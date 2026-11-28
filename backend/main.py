import os
import re
import json
import time
import random
from pathlib import Path

from dotenv import load_dotenv
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from google import genai

from ingestion import save_and_extract
from rag_engine import store_document, retrieve_documents, collection


# ============================================================
# CONFIGURATION
# ============================================================

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = "gemini-3.8-flash"

STORAGE_DIR = Path("storage")
STORAGE_DIR.mkdir(exist_ok=True)

app = FastAPI(
    title="GapFinder AI API",
    description="AI-powered student knowledge gap detection system",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ============================================================
# REQUEST MODELS
# ============================================================

class AskRequest(BaseModel):
    question: str


class QuizAnswer(BaseModel):
    question: str
    topic: str = "General Concepts"
    correct_answer: str
    selected_answer: str
    explanation: str = ""


class QuizEvaluationRequest(BaseModel):
    answers: list[QuizAnswer]


class RevisionPlanRequest(BaseModel):
    weak_topics: list = Field(default_factory=list)
    topic_report: dict = Field(default_factory=dict)
    available_hours: int = 2
    study_days: int = 3


# ============================================================
# GEMINI FUNCTIONS
# ============================================================

def get_gemini_client():
    if not GEMINI_API_KEY:
        return None

    return genai.Client(api_key=GEMINI_API_KEY)


def generate_with_retry(prompt, max_attempts=3):
    client = get_gemini_client()

    if client is None:
        raise RuntimeError("Gemini API key is not configured.")

    last_error = None

    for attempt in range(max_attempts):
        try:
            response = client.models.generate_content(
                model=GEMINI_MODEL,
                contents=prompt
            )

            if not response.text:
                raise RuntimeError("Gemini returned an empty response.")

            return response.text

        except Exception as error:
            last_error = error
            error_text = str(error).upper()

            temporary_error = any(term in error_text for term in [
                "503", "UNAVAILABLE", "429",
                "RESOURCE_EXHAUSTED", "500",
                "502", "504", "INTERNAL",
                "HIGH DEMAND"
            ])

            if not temporary_error:
                raise

            if attempt < max_attempts - 1:
                time.sleep(2 * (attempt + 1))

    raise RuntimeError(
        f"Gemini is temporarily unavailable: {last_error}"
    )


def parse_json_response(response_text):
    cleaned = response_text.strip()

    cleaned = re.sub(r"^```json\s*", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"^```\s*", "", cleaned)
    cleaned = re.sub(r"\s*```$", "", cleaned)

    # Handle responses containing extra text around JSON.
    start = cleaned.find("{")
    end = cleaned.rfind("}")

    if start == -1 or end == -1:
        raise ValueError("No valid JSON object found in Gemini response.")

    return json.loads(cleaned[start:end + 1])


# ============================================================
# DOCUMENT RETRIEVAL
# ============================================================

def get_relevant_context(question, top_k=5):
    try:
        if collection.count() == 0:
            return []

        results = retrieve_documents(question, top_k=top_k)
        documents = results.get("documents", [])

        if documents and documents[0]:
            return documents[0]

        return []

    except Exception as error:
        print("Document retrieval error:", error)
        return []


def get_all_document_chunks():
    try:
        results = collection.get(
            include=["documents", "metadatas"]
        )

        documents = results.get("documents", [])
        metadatas = results.get("metadatas", [])

        output = []

        for index, document in enumerate(documents):
            if not document or not document.strip():
                continue

            metadata = (
                metadatas[index]
                if index < len(metadatas) and metadatas[index]
                else {}
            )

            output.append({
                "text": document,
                "filename": metadata.get(
                    "filename", "Uploaded material"
                )
            })

        return output

    except Exception as error:
        print("Could not read document chunks:", error)
        return []


def format_context(documents):
    return "\n\n".join(documents)


# ============================================================
# TOPIC AND CONTENT EXTRACTION
# ============================================================

def clean_line(line):
    line = re.sub(r"^\s*[\d.)\-•*]+\s*", "", line)
    line = re.sub(r"\s+", " ", line)
    return line.strip()


def is_heading(line):
    if not line:
        return False

    text = re.sub(r"\s+", " ", line).strip()
    lower = text.lower()

    if len(text) > 90 or len(text.split()) > 10:
        return False

    if text.endswith((".", "?", "!", ",", ":", ";")):
        return False

    rejected_phrases = [
        "marks", "mark)", "question", "answer",
        "explain ", "define ", "write ",
        "describe ", "discuss ", "short note",
        "long answer", "important questions",
        "answer the following"
    ]

    if any(phrase in lower for phrase in rejected_phrases):
        return False

    words = re.findall(r"[A-Za-z][A-Za-z'-]*", text)

    if not words:
        return False

    if words[0].lower() in {
        "and", "or", "but", "with", "of", "to",
        "for", "in", "on", "by", "from", "as",
        "the", "a", "an"
    }:
        return False

    if words[-1].lower() in {
        "and", "or", "but", "with", "of",
        "to", "for", "in", "on", "by", "from"
    }:
        return False

    title_like = sum(
        1 for word in words if word[0].isupper()
    ) >= max(1, len(words) // 2)

    numbered = bool(
        re.match(
            r"^(unit|chapter|module|topic)\s+[\w.-]+",
            lower
        )
    )

    return title_like or numbered


def clean_topic(topic):
    """
    Normalize a topic label and reject question fragments or sentences.
    Topic labels should be short concept names, not instructions or answers.
    """
    if not topic:
        return "General Concepts"

    topic = str(topic).strip()
    topic = re.sub(r"^\s*(?:topic\s*[:=-]\s*)", "", topic, flags=re.IGNORECASE)
    topic = re.sub(r"^\s*\d+[.)-]\s*", "", topic)
    topic = re.sub(r"\s+", " ", topic)
    topic = topic.strip(" .,:;!?-–—()[]{}")

    lower = topic.lower()
    words = lower.split()

    invalid_starts = (
        "define ", "explain ", "describe ", "discuss ", "what ",
        "which ", "how ", "why ", "according to ", "write ",
        "state ", "mention ", "give ", "identify ", "compare ",
        "differentiate ", "the following"
    )
    invalid_phrases = (
        "study material", "question bank", "answer the following",
        "important questions", "short answer", "long answer",
        "how probabilities", "which statement", "according to your",
        "is defined as", "refers to", "means that"
    )
    invalid_endings = {
        "it", "they", "them", "this", "that", "these", "those",
        "is", "are", "was", "were", "and", "or", "with", "of",
        "to", "for", "in", "on", "by", "from", "because"
    }

    has_sentence_punctuation = any(mark in topic for mark in ("?", "!", "\n"))
    has_bad_symbol_start = bool(re.match(r"^[+*=<>]", topic))

    if (
        len(topic) < 3
        or len(topic) > 60
        or len(words) > 6
        or lower.startswith(invalid_starts)
        or any(phrase in lower for phrase in invalid_phrases)
        or words[-1] in invalid_endings
        or has_sentence_punctuation
        or has_bad_symbol_start
        or lower in {"general", "general concepts", "study material", "unknown"}
    ):
        return "General Concepts"

    # Reject labels that look like fragments rather than noun phrases.
    if re.search(r"\b(?:it|this|that|they|because|therefore)\b", lower):
        return "General Concepts"

    return topic


def infer_topic_from_question(question_text, options=None, correct_answer=None):
    """Try to recover a concise concept label when an AI topic is invalid."""
    question_text = re.sub(r"\s+", " ", str(question_text)).strip()

    patterns = [
        r"(?:what is|define|explain|describe|meaning of|concept of)\s+(?:the\s+)?([A-Za-z][A-Za-z0-9-]*(?:\s+[A-Za-z][A-Za-z0-9-]*){0,4})",
        r"(?:algorithm|method|model|protocol|technique|process)\s+(?:called|known as)\s+([A-Za-z][A-Za-z0-9-]*(?:\s+[A-Za-z][A-Za-z0-9-]*){0,3})",
        r"(?:role|purpose|function|property|characteristic)\s+of\s+(?:the\s+)?([A-Za-z][A-Za-z0-9-]*(?:\s+[A-Za-z][A-Za-z0-9-]*){0,4})"
    ]

    for pattern in patterns:
        match = re.search(pattern, question_text, flags=re.IGNORECASE)
        if match:
            candidate = clean_topic(match.group(1))
            if candidate != "General Concepts":
                return candidate

    if isinstance(options, dict) and correct_answer:
        answer_option = clean_topic(options.get(correct_answer, ""))
        if answer_option != "General Concepts":
            return answer_option

    return "Core Concepts"


def extract_content_items(documents):
    items = []
    current_topic = "General Concepts"

    ignored_phrases = [
        "question bank",
        "exam-ready answers",
        "preparation rule",
        "units covered",
        "table of contents",
        "copyright",
        "all rights reserved",
        "answer the following",
        "important questions",
        "previous year questions"
    ]

    for document in documents:
        for raw_line in document.splitlines():
            line = clean_line(raw_line)

            if not line or line.startswith("[Page"):
                continue

            lower_line = line.lower()

            if any(
                phrase in lower_line
                for phrase in ignored_phrases
            ):
                continue

            if len(line) <= 90 and is_heading(line):
                current_topic = clean_topic(line)
                continue

            line = re.sub(
                r"\s*\(?\s*\d+\s*marks?\s*\)?$",
                "",
                line,
                flags=re.IGNORECASE
            ).strip()

            if len(line) < 35:
                continue

            if len(line.split()) < 6 or len(line) > 600:
                continue

            first_word = line.split()[0].lower()

            if first_word in {
                "and", "or", "but", "also",
                "which", "that", "because"
            }:
                continue

            items.append({
                "text": line,
                "topic": current_topic
            })

    unique_items = []
    seen = set()

    for item in items:
        key = item["text"].lower()

        if key not in seen:
            seen.add(key)
            unique_items.append(item)

    return unique_items


# ============================================================
# DEFINITION EXTRACTION
# ============================================================

def extract_definitions(items):
    definitions = []

    patterns = [
        r"^(.{2,65}?)\s+is defined as\s+(.{15,})$",
        r"^(.{2,65}?)\s+refers to\s+(.{15,})$",
        r"^(.{2,65}?)\s+means\s+(.{15,})$",
        r"^(.{2,65}?)\s+is\s+(.{20,})$",
        r"^(.{2,65}?)\s+are\s+(.{20,})$"
    ]

    for item in items:
        sentence = item["text"]

        for pattern in patterns:
            match = re.match(
                pattern,
                sentence,
                re.IGNORECASE
            )

            if not match:
                continue

            term = match.group(1).strip(" :-")
            definition = match.group(2).strip()

            if (
                len(term) < 3
                or len(term.split()) > 8
                or len(definition) < 15
            ):
                continue

            definitions.append({
                "term": clean_topic(term),
                "definition": definition,
                # Use the actual defined concept as the topic.
                "topic": clean_topic(term)
            })

            break

    return definitions


# ============================================================
# LOCAL FALLBACK QUIZ GENERATOR
# ============================================================

def generate_local_quiz(documents):
    items = extract_content_items(documents)

    if not items:
        raise HTTPException(
            status_code=503,
            detail="Not enough readable study content to generate a quiz."
        )

    definitions = extract_definitions(items)

    quiz = []
    used_questions = set()
    letters = ["A", "B", "C", "D"]

    # Definition-based questions.
    if len(definitions) >= 4:
        random.shuffle(definitions)

        for definition in definitions:
            if len(quiz) >= 5:
                break

            correct_term = definition["term"]

            distractors = list(dict.fromkeys([
                item["term"]
                for item in definitions
                if item["term"].lower() != correct_term.lower()
            ]))

            if len(distractors) < 3:
                continue

            options_list = [
                correct_term
            ] + distractors[:3]

            random.shuffle(options_list)

            correct_letter = letters[
                options_list.index(correct_term)
            ]

            question_text = (
                "Which concept is described by this definition?\n"
                + definition["definition"]
            )

            if question_text in used_questions:
                continue

            used_questions.add(question_text)

            quiz.append({
                "question": question_text,
                "options": {
                    letters[i]: options_list[i]
                    for i in range(4)
                },
                "correct_answer": correct_letter,
                "explanation": (
                    f"According to your uploaded material, "
                    f"{correct_term} means "
                    f"{definition['definition']}"
                ),
                "topic": correct_term
            })

    # Source-based questions if fewer than five definitions exist.
    if len(quiz) < 5:
        remaining_items = items.copy()
        random.shuffle(remaining_items)

        for item in remaining_items:
            if len(quiz) >= 5:
                break

            statement = item["text"]

            # Avoid repeating a question.
            question_text = (
                "Which statement is supported by your uploaded "
                "study material?"
            )

                        if question_text in used_questions:
                continue

            distractors = [
                other["text"]
                for other in remaining_items
                if other["text"] != statement
            ]

            if len(distractors) < 3:
                continue

            options_list = [statement] + distractors[:3]
            random.shuffle(options_list)

            correct_letter = letters[
                options_list.index(statement)
            ]

            used_questions.add(question_text)

            quiz.append({
                "question": question_text,
                "options": {
                    letters[i]: options_list[i]
                    for i in range(4)
                },
                "correct_answer": correct_letter,
                "explanation": (
                    "This statement is taken from your uploaded "
                    "study material."
                ),
                "topic": clean_topic(item["topic"])
            })

    if not quiz:
        raise HTTPException(
            status_code=503,
            detail=(
                "The uploaded document does not contain enough "
                "distinct content for a quiz."
            )
        )

    return quiz[:5]


# ============================================================
# QUIZ VALIDATION
# ============================================================

def validate_quiz(quiz):
    if not isinstance(quiz, list) or len(quiz) < 1:
        raise ValueError("Quiz is empty or invalid.")

    valid_quiz = []

    for question in quiz:
        if not isinstance(question, dict):
            continue

        options = question.get("options", {})

        correct_answer = str(
            question.get("correct_answer", "")
        ).upper().strip()

        if not isinstance(options, dict):
            continue

        if not all(
            key in options for key in ["A", "B", "C", "D"]
        ):
            continue

        if correct_answer not in ["A", "B", "C", "D"]:
            continue

        if not question.get("question"):
            continue

        topic = clean_topic(question.get("topic"))

        # Replace question-like or fragment-like labels with a concept
        # inferred from the question or its correct option.
        if topic == "General Concepts":
            topic = infer_topic_from_question(
                question_text=question["question"],
                options=options,
                correct_answer=correct_answer
            )

        valid_quiz.append({
            "question": str(question["question"]),
            "options": {
                "A": str(options["A"]),
                "B": str(options["B"]),
                "C": str(options["C"]),
                "D": str(options["D"])
            },
            "correct_answer": correct_answer,
            "explanation": str(
                question.get("explanation", "")
            ),
            "topic": topic
        })

    if not valid_quiz:
        raise ValueError("Gemini did not return valid MCQs.")

    return valid_quiz[:5]


# ============================================================
# BASIC ROUTES
# ============================================================

@app.get("/")
def home():
    return {
        "message": "Welcome to GapFinder AI API",
        "status": "running"
    }


@app.get("/api/health")
def health():
    return {
        "status": "healthy",
        "gemini_configured": bool(GEMINI_API_KEY),
        "model": GEMINI_MODEL
    }


# ============================================================
# UPLOAD DOCUMENT
# ============================================================

@app.post("/api/upload")
async def upload_document(
    file: UploadFile = File(...),
    doc_type: str = Form("notes")
):
    try:
        result = await save_and_extract(file, doc_type)

        if not result.get("extracted_text", "").strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text was found in this document."
            )

        chunks_stored = store_document(
            result["extracted_text"],
            result["filename"],
            result["doc_type"]
        )

        return {
            "message": "Document uploaded successfully",
            "filename": result["filename"],
            "doc_type": result["doc_type"],
            "character_count": result["character_count"],
            "chunks_stored": chunks_stored,
            "preview": result["extracted_text"][:500]
        }

    except HTTPException:
        raise

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Document upload failed: {str(error)}"
        )


# ============================================================
# GET UPLOADED DOCUMENTS
# ============================================================

@app.get("/api/documents")
def get_documents():
    try:
        results = collection.get(
            include=["metadatas"]
        )

        metadatas = results.get("metadatas", [])
        documents = {}

        for metadata in metadatas:
            if not metadata:
                continue

            filename = metadata.get("filename", "Unknown")
            doc_type = metadata.get("doc_type", "notes")

            documents[filename] = {
                "filename": filename,
                "doc_type": doc_type
            }

        return {
            "documents": list(documents.values()),
            "total_documents": len(documents)
        }

    except Exception as error:
        raise HTTPException(
            status_code=500,
            detail=f"Could not retrieve documents: {str(error)}"
        )


# ============================================================
# AI STUDY ASSISTANT
# ============================================================

@app.post("/api/ask")
def ask_question(request: AskRequest):
    documents = get_relevant_context(
        request.question,
        top_k=5
    )

    if not documents:
        raise HTTPException(
            status_code=404,
            detail="No uploaded study material found. Upload a document first."
        )

    context = format_context(documents)

    prompt = f"""
You are GapFinder AI, an educational study assistant.

Answer the student's question using ONLY the supplied study material.

Explain concepts in simple student-friendly language.
Use headings, bullet points and examples where useful.
Do not invent information that is not present in the material.

STUDY MATERIAL:
{context}

STUDENT QUESTION:
{request.question}

Give a clear and helpful answer.
"""

    try:
        answer = generate_with_retry(prompt)

        return {
            "question": request.question,
            "answer": answer,
            "sources": [
                {
                    "filename": "Uploaded study material",
                    "chunk_number": index + 1
                }
                for index in range(len(documents))
            ],
            "generation_mode": "gemini"
        }

    except Exception as error:
        raise HTTPException(
            status_code=502,
            detail=f"Answer generation failed: {str(error)}"
        )


# ============================================================
# GENERATE DIAGNOSTIC QUIZ
# ============================================================

@app.post("/api/generate-quiz")
def generate_quiz(request: AskRequest):
    documents = get_all_document_chunks()

    if not documents:
        raise HTTPException(
            status_code=404,
            detail="Upload study material before generating a quiz."
        )

    all_text = [
        item["text"] for item in documents
    ]

    context = format_context(all_text)

    prompt = f"""
You are an expert educational assessment generator.

Analyze the uploaded study material and identify its actual
concepts, definitions, subtopics and learning objectives.

Generate exactly 5 meaningful diagnostic MCQs.

Requirements:
1. Test understanding, not document titles.
2. Use different concepts wherever possible.
3. Use clear college-level language.
4. Each question must have four meaningful options.
5. Only one option must be correct.
6. Give a clear explanation.
7. The topic field MUST contain a short, actual concept name.
8. Never use "Study Material", "General", marks or question numbers as topics.
9. Do not invent information outside the uploaded material.
10. Cover different concepts from the uploaded content.
11. Topic names should be concise, usually 2-6 words.
12. Do not copy question paper instructions as topic names.
13. A topic must be a noun phrase naming one concept, not a question or sentence.
14. Never start a topic with Define, Explain, What, Which, How, or According to.
15. Never include sentence fragments such as "It", "This", "They", or "How probabilities".
16. If unsure, use "Core Concepts".

Return ONLY valid JSON in this structure:

{{
  "quiz": [
    {{
      "question": "Question text",
      "options": {{
        "A": "Option A",
        "B": "Option B",
        "C": "Option C",
        "D": "Option D"
      }},
      "correct_answer": "A",
      "explanation": "Explanation",
      "topic": "Actual concept name"
    }}
  ]
}}

UPLOADED STUDY MATERIAL:
{context}

STUDENT REQUEST:
{request.question}
"""

    try:
        response_text = generate_with_retry(prompt)

        parsed = parse_json_response(response_text)

        quiz = validate_quiz(
            parsed.get("quiz", [])
        )

        return {
            "quiz": quiz,
            "generation_mode": "gemini"
        }

    except Exception as error:
        print("Gemini quiz generation failed:", str(error))
        print("Using local quiz generator.")

        quiz = generate_local_quiz(all_text)

        return {
            "quiz": quiz,
            "generation_mode": "local_fallback",
            "message": (
                "A practice quiz was generated from your uploaded "
                "study material using the local question generator."
            )
        }


# ============================================================
# EVALUATE QUIZ
# ============================================================

@app.post("/api/evaluate-quiz")
def evaluate_quiz(request: QuizEvaluationRequest):
    answers = request.answers

    if not answers:
        raise HTTPException(
            status_code=400,
            detail="No quiz answers were submitted."
        )

    total_questions = len(answers)
    correct_count = 0
    topic_report = {}
    incorrect_questions = []

    for answer in answers:
        topic = clean_topic(answer.topic)

        if topic not in topic_report:
            topic_report[topic] = {
                "correct": 0,
                "total": 0,
                "percentage": 0
            }

        topic_report[topic]["total"] += 1

        is_correct = (
            answer.selected_answer.strip().upper()
            == answer.correct_answer.strip().upper()
        )

        if is_correct:
            correct_count += 1
            topic_report[topic]["correct"] += 1

        else:
            incorrect_questions.append({
                "question": answer.question,
                "topic": topic,
                "selected_answer": answer.selected_answer,
                "correct_answer": answer.correct_answer,
                "explanation": answer.explanation
            })

    for topic, report in topic_report.items():
        report["percentage"] = round(
            report["correct"] / report["total"] * 100,
            2
        )

    percentage = round(
        correct_count / total_questions * 100,
        2
    )

    weak_topics = [
        topic
        for topic, report in topic_report.items()
        if report["percentage"] < 60
    ]

    return {
        "total_questions": total_questions,
        "correct_answers": correct_count,
        "wrong_answers": total_questions - correct_count,
        "score": correct_count,
        "percentage": percentage,
        "topic_report": topic_report,
        "weak_topics": weak_topics,
        "incorrect_questions": incorrect_questions
    }


# ============================================================
# GENERATE PERSONALIZED REVISION PLAN
# ============================================================

@app.post("/api/revision-plan")
def generate_revision_plan(request: RevisionPlanRequest):
    weak_topics = request.weak_topics

    if not weak_topics:
        weak_topics = [
            topic
            for topic, report in request.topic_report.items()
            if isinstance(report, dict)
            and report.get("percentage", 100) < 60
        ]

    if not weak_topics:
        weak_topics = ["General Revision"]

    study_days = max(
        1, min(request.study_days, 14)
    )

    available_hours = max(
        1, min(request.available_hours, 12)
    )

    prompt = f"""
You are an expert educational revision planner.

Create a personalized and realistic study plan.

Weak topics:
{json.dumps(weak_topics)}

Topic performance:
{json.dumps(request.topic_report)}

Available study hours per day:
{available_hours}

Number of study days:
{study_days}

Return ONLY valid JSON in this format:

{{
  "summary": "Short summary of the revision strategy",
  "days": [
    {{
      "day": "Day 1",
      "focus": "Topic name",
      "duration": "2 hours",
      "tasks": [
        "Revise important concepts",
        "Practice questions"
      ],
      "goal": "Learning goal"
    }}
  ]
}}

Create exactly the requested number of study days.
Prioritize topics with lower scores.
Make tasks specific to the topics.
Do not introduce unrelated topics.
"""

    try:
        response_text = generate_with_retry(prompt)
        parsed = parse_json_response(response_text)

        if not isinstance(parsed.get("days"), list):
            raise ValueError("Invalid revision plan returned.")

        return {
            "revision_plan": parsed,
            "generation_mode": "gemini"
        }

    except Exception as error:
        print("Gemini revision plan failed:", str(error))

        days = []

        for index in range(study_days):
            topic = weak_topics[index % len(weak_topics)]

            days.append({
                "day": f"Day {index + 1}",
                "focus": str(topic),
                "duration": f"{available_hours} hours",
                "tasks": [
                    f"Read and revise the important concepts of {topic}",
                    f"Make short notes about {topic}",
                    f"Practice questions related to {topic}",
                    "Review mistakes and revise difficult concepts"
                ],
                "goal": f"Improve understanding of {topic}"
            })

        return {
            "revision_plan": {
                "summary": (
                    "A personalized basic revision plan was created "
                    "from your quiz performance."
                ),
                "days": days
            },
            "generation_mode": "local_fallback"
        }
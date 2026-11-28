# GapFinder AI
### Find What the Student Doesn't Know

GapFinder AI is an AI-powered personalized learning platform that identifies students' knowledge gaps by analyzing their uploaded study materials. It helps students understand which topics they have mastered and which topics require more attention.

## Problem Statement

Students often study large amounts of academic material without knowing which concepts they understand and which they have not mastered. Traditional assessments provide scores but may not provide a clear picture of topic-wise knowledge gaps.

GapFinder AI addresses this problem through AI-powered document analysis, diagnostic assessments, topic mapping, and personalized revision planning.

## Key Features

- **Study Material Upload:** Upload academic documents such as PDF and TXT files.
- **AI Study Assistant:** Ask questions and receive answers grounded in uploaded study materials.
- **Diagnostic Quiz Generation:** Automatically generate multiple-choice questions from uploaded content.
- **Quiz Evaluation:** Evaluate student answers and calculate performance.
- **Knowledge Gap Detection:** Identify weak topics based on quiz performance.
- **Topic Mapping:** Categorize topics into Strong, Medium, and Weak learning areas.
- **Personalized Revision Plan:** Generate revision tasks based on identified learning gaps.
- **Progress Dashboard:** Track quiz performance, topic-wise understanding, and learning progress.

## Technology Stack

### Frontend
- React.js
- Vite
- Tailwind CSS
- Axios
- Recharts
- Lucide React

### Backend
- Python
- FastAPI
- Uvicorn

### AI and Machine Learning
- Google Gemini API
- Sentence Transformers
- Retrieval-Augmented Generation (RAG)
- Natural Language Processing

### Database and Document Processing
- ChromaDB
- PyMuPDF
- Python document-processing libraries

## Project Structure

```text
GapFinderAI/
│
├── backend/
│   ├── main.py
│   ├── ingestion.py
│   ├── rag_engine.py
│   ├── .env
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── components and pages
│   ├── package.json
│   └── index.html
│
└── README.md
```

*The structure above represents the main project organization. Additional files may be present.*

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd GapFinderAI
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
python -m venv venv
```

Activate the virtual environment on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Create a `.env` file inside the backend folder:

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Start the backend:

```bash
uvicorn main:app --reload
```

Backend API:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the frontend in your browser:

`http://localhost:5173`

## Working Workflow

1. Upload syllabus, textbooks, notes, or other study materials.
2. The backend extracts and processes document content.
3. The AI-powered retrieval system identifies relevant information.
4. Students generate diagnostic quizzes from their study material.
5. The system evaluates submitted answers.
6. Topic-wise performance is analyzed to identify knowledge gaps.
7. A personalized revision plan helps students improve.
8. The Progress Dashboard displays learning performance.

## Expected Outcome

GapFinder AI provides students with a structured understanding of their learning progress. Instead of focusing only on overall marks, students can identify specific concepts that require improvement and follow a personalized revision strategy.

## Future Enhancements

- Support for additional document formats.
- More advanced adaptive quiz generation.
- Long-term student performance analytics.
- Syllabus-to-question mapping.
- Personalized learning recommendations.
- Cloud deployment and multi-user support.

## Project Information

**Project Name:** GapFinder AI  
**Category:** Artificial Intelligence / EdTech  
**Core Concept:** AI-powered Student Knowledge Gap Detection

---

*GapFinder AI — Learn smarter by discovering what you don't know.*

import { useState } from "react";
import axios from "axios";
import {
  Brain,
  CheckCircle,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
  Send,
  Trophy,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";
const HISTORY_KEY = "gapfinderEvaluationHistory";
const LATEST_KEY = "gapfinderEvaluation";
const MAX_HISTORY = 50;

export default function Quiz() {
  const [quiz, setQuiz] = useState([]);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const generateQuiz = async () => {
    setLoading(true);
    setError("");
    setQuiz([]);
    setAnswers({});
    setResult(null);

    try {
      const response = await axios.post(`${API_URL}/api/generate-quiz`, {
        question:
          "Generate a diagnostic quiz covering the important topics in my uploaded study material.",
      });

      const questions = response.data.quiz || [];

      if (!questions.length) {
        throw new Error(
          "No questions were generated. Upload study material first."
        );
      }

      setQuiz(questions);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          err.message ||
          "Could not generate the quiz. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  const selectAnswer = (questionIndex, option) => {
    setAnswers((previous) => ({
      ...previous,
      [questionIndex]: option,
    }));
  };

  const submitQuiz = async () => {
    if (Object.keys(answers).length !== quiz.length) {
      setError("Please answer every question before submitting.");
      return;
    }

    setSubmitting(true);
    setError("");

    try {
      const formattedAnswers = quiz.map((question, index) => ({
        question: question.question,
        topic: question.topic || "General",
        correct_answer: question.correct_answer,
        selected_answer: answers[index],
      }));

      const response = await axios.post(
        `${API_URL}/api/evaluate-quiz`,
        { answers: formattedAnswers }
      );

      const evaluation = response.data;

      // Save the latest evaluation.
      localStorage.setItem(
        LATEST_KEY,
        JSON.stringify(evaluation)
      );

      // Load previously saved quiz results.
      let history = [];

      try {
        const savedHistory = localStorage.getItem(HISTORY_KEY);
        const parsedHistory = savedHistory
          ? JSON.parse(savedHistory)
          : [];

        history = Array.isArray(parsedHistory) ? parsedHistory : [];
      } catch {
        history = [];
      }

      // Add the newly completed quiz to history.
      const historyEntry = {
        ...evaluation,
        completedAt: new Date().toISOString(),
      };

      history.push(historyEntry);

      // Keep only the latest 50 results.
      history = history.slice(-MAX_HISTORY);

      localStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(history)
      );

      setResult(evaluation);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Could not evaluate your answers. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const getOptionText = (question, option) => {
    if (typeof question.options === "object" && question.options !== null) {
      return question.options[option] || option;
    }
    return option;
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <div className="mb-3 flex items-center gap-3">
            <div className="rounded-xl bg-purple-100 p-3 text-purple-700">
              <Brain size={28} />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-slate-800">
                Diagnostic Quiz
              </h1>
              <p className="text-slate-500">
                Test your understanding and discover your weak topics.
              </p>
            </div>
          </div>
        </div>

        {!quiz.length && !loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
            <Brain className="mx-auto mb-4 text-purple-600" size={48} />
            <h2 className="mb-2 text-xl font-semibold text-slate-800">
              Ready to test your knowledge?
            </h2>
            <p className="mx-auto mb-6 max-w-lg text-slate-500">
              GapFinder AI will generate questions based on your uploaded
              syllabus, notes, textbooks, and study material.
            </p>
            <button
              onClick={generateQuiz}
              className="rounded-xl bg-purple-600 px-6 py-3 font-semibold text-white hover:bg-purple-700"
            >
              Generate Diagnostic Quiz
            </button>
          </div>
        )}

        {loading && (
          <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
            <LoaderCircle
              className="mx-auto mb-4 animate-spin text-purple-600"
              size={40}
            />
            <p className="font-medium text-slate-700">
              Generating your questions...
            </p>
            <p className="mt-1 text-sm text-slate-500">
              This may take a few moments.
            </p>
          </div>
        )}

        {error && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle className="mt-0.5 shrink-0" size={20} />
            <p>{error}</p>
          </div>
        )}

        {quiz.length > 0 && !result && (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-sm">
              <div>
                <p className="font-semibold text-slate-800">
                  Your Diagnostic Assessment
                </p>
                <p className="text-sm text-slate-500">
                  {Object.keys(answers).length} of {quiz.length} answered
                </p>
              </div>
              <span className="rounded-full bg-purple-100 px-4 py-2 text-sm font-semibold text-purple-700">
                {quiz.length} Questions
              </span>
            </div>

            {quiz.map((question, index) => (
              <div
                key={index}
                className="mb-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="mb-4 flex items-start justify-between gap-3">
                  <h3 className="font-semibold text-slate-800">
                    <span className="mr-2 text-purple-600">
                      Q{index + 1}.
                    </span>
                    {question.question}
                  </h3>
                  <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                    {question.topic || "General"}
                  </span>
                </div>

                <div className="space-y-3">
                  {["A", "B", "C", "D"].map((option) => (
                    <button
                      key={option}
                      onClick={() => selectAnswer(index, option)}
                      className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left transition ${
                        answers[index] === option
                          ? "border-purple-500 bg-purple-50 text-purple-800"
                          : "border-slate-200 hover:border-purple-300 hover:bg-slate-50"
                      }`}
                    >
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold">
                        {option}
                      </span>
                      <span className="text-sm">
                        {getOptionText(question, option)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <button
              onClick={submitQuiz}
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-4 font-semibold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <>
                  <LoaderCircle className="animate-spin" size={20} />
                  Evaluating...
                </>
              ) : (
                <>
                  <Send size={20} />
                  Submit Quiz
                </>
              )}
            </button>
          </>
        )}

        {result && (
          <div className="space-y-6">
            <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
              <Trophy className="mx-auto mb-3 text-yellow-500" size={48} />
              <h2 className="text-2xl font-bold text-slate-800">
                Quiz Completed!
              </h2>
              <p className="mt-2 text-slate-500">
                Here is your diagnostic performance.
              </p>
              <p className="mt-5 text-5xl font-bold text-purple-700">
                {result.score ?? 0}%
              </p>
              <p className="mt-2 font-medium text-slate-600">
                {result.performance || "Your assessment result"}
              </p>
              <p className="mt-3 text-sm text-green-700">
                Your quiz result has been saved to Progress.
              </p>
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-bold text-slate-800">
                Topic-wise Performance
              </h3>
              {result.topic_report &&
              Object.keys(result.topic_report).length > 0 ? (
                <div className="space-y-4">
                  {Object.entries(result.topic_report).map(([topic, data]) => {
                    const percentage =
                      typeof data === "number"
                        ? data
                        : data.percentage ?? data.score ?? 0;

                    return (
                      <div key={topic}>
                        <div className="mb-2 flex justify-between gap-3 text-sm">
                          <span className="font-medium text-slate-700">
                            {topic}
                          </span>
                          <span className="font-semibold text-slate-600">
                            {percentage}%
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-purple-500"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(0, percentage)
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-slate-500">
                  No topic-wise report is available.
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-800">
                <AlertCircle className="text-orange-500" />
                Topics to Improve
              </h3>
              {result.weak_topics?.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {result.weak_topics.map((topic, index) => (
                    <span
                      key={index}
                      className="rounded-full bg-orange-100 px-4 py-2 text-sm font-medium text-orange-700"
                    >
                      {typeof topic === "string" ? topic : topic.topic}
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-green-700">
                  Great work! No weak topics were identified.
                </p>
              )}
            </div>

            <div className="rounded-2xl bg-white p-6 shadow-sm">
              <h3 className="mb-4 text-lg font-bold text-slate-800">
                Answer Review
              </h3>
              <div className="space-y-4">
                {quiz.map((question, index) => {
                  const correct =
                    answers[index] === question.correct_answer;

                  return (
                    <div
                      key={index}
                      className="rounded-xl border border-slate-200 p-4"
                    >
                      <p className="mb-2 font-medium text-slate-800">
                        Q{index + 1}. {question.question}
                      </p>
                      <p
                        className={`flex items-center gap-2 text-sm font-medium ${
                          correct ? "text-green-700" : "text-red-700"
                        }`}
                      >
                        {correct ? (
                          <CheckCircle size={17} />
                        ) : (
                          <AlertCircle size={17} />
                        )}
                        Your answer: {answers[index]}
                        {!correct &&
                          ` | Correct answer: ${question.correct_answer}`}
                      </p>
                      {question.explanation && (
                        <p className="mt-2 text-sm text-slate-500">
                          {question.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={generateQuiz}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-purple-600 px-6 py-4 font-semibold text-white hover:bg-purple-700"
            >
              <RefreshCw size={20} />
              Generate Another Quiz
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

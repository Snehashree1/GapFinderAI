
import React from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Target,
  RefreshCw,
  BookOpen,
} from "lucide-react";

function GapReport() {
  const navigate = useNavigate();

  let result = null;

  try {
    const saved = localStorage.getItem("gapfinderEvaluation");
    result = saved ? JSON.parse(saved) : null;
  } catch (error) {
    console.error("Unable to read quiz results:", error);
  }

  if (!result) {
    return (
      <div className="p-8">
        <div className="bg-white rounded-2xl shadow-sm border p-10 text-center">
          <Target className="mx-auto text-blue-500 mb-4" size={48} />
          <h1 className="text-2xl font-bold text-gray-800 mb-2">
            Your Gap Report
          </h1>
          <p className="text-gray-500 mb-6">
            Complete your diagnostic quiz to discover your learning gaps.
          </p>
          <button
            onClick={() => navigate("/quiz")}
            className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700"
          >
            Take Diagnostic Quiz
          </button>
        </div>
      </div>
    );
  }

  const score = Number(result.score ?? 0);
  const total = Number(result.total_questions ?? result.total ?? 0);
  const percentage = Number(
    result.percentage ?? (total > 0 ? (score / total) * 100 : 0)
  );

  const weakTopics = result.weak_topics || [];
  const topicReport = result.topic_report || {};
  const incorrectQuestions = result.incorrect_questions || [];

  const topicEntries = Array.isArray(topicReport)
    ? topicReport
    : Object.entries(topicReport).map(([topic, details]) => ({
        topic,
        ...(typeof details === "object" ? details : { score: details }),
      }));

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          Your Gap Report
        </h1>
        <p className="text-gray-500 mt-2">
          Understand your performance and identify topics that need improvement.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-6 rounded-2xl shadow-sm border">
          <TrendingUp className="text-blue-500 mb-3" size={30} />
          <p className="text-gray-500 text-sm">Quiz Score</p>
          <h2 className="text-3xl font-bold text-gray-800">
            {score}/{total || "—"}
          </h2>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border">
          <Target className="text-green-500 mb-3" size={30} />
          <p className="text-gray-500 text-sm">Overall Performance</p>
          <h2 className="text-3xl font-bold text-gray-800">
            {percentage.toFixed(1)}%
          </h2>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border">
          <AlertTriangle className="text-orange-500 mb-3" size={30} />
          <p className="text-gray-500 text-sm">Weak Topics</p>
          <h2 className="text-3xl font-bold text-gray-800">
            {weakTopics.length}
          </h2>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">
          Overall Performance
        </h2>

        <div className="w-full bg-gray-100 rounded-full h-4">
          <div
            className="bg-blue-600 h-4 rounded-full transition-all"
            style={{
              width: `${Math.min(100, Math.max(0, percentage))}%`,
            }}
          />
        </div>

        <p className="text-gray-600 mt-3">
          {percentage >= 80
            ? "Excellent work! You have a strong understanding of the material."
            : percentage >= 60
            ? "Good progress! Revise the topics where you lost marks."
            : "You have some learning gaps. Follow your personalized revision plan."}
        </p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">
          Topic-wise Performance
        </h2>

        {topicEntries.length > 0 ? (
          <div className="space-y-5">
            {topicEntries.map((item, index) => {
              const topic = item.topic || item.name || `Topic ${index + 1}`;
              const topicScore = Number(
                item.percentage ??
                item.accuracy ??
                item.score ??
                0
              );

              return (
                <div key={index}>
                  <div className="flex justify-between mb-2 gap-3">
                    <span className="font-medium text-gray-700">{topic}</span>
                    <span className="text-sm text-gray-600">
                      {topicScore.toFixed(1)}%
                    </span>
                  </div>
                  <div className="bg-gray-100 h-3 rounded-full">
                    <div
                      className={`h-3 rounded-full ${
                        topicScore >= 60 ? "bg-green-500" : "bg-orange-500"
                      }`}
                      style={{
                        width: `${Math.min(100, Math.max(0, topicScore))}%`,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-500">No topic-wise performance available.</p>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <AlertTriangle className="text-orange-500" />
          Topics to Improve
        </h2>

        {weakTopics.length > 0 ? (
          <div className="space-y-3">
            {weakTopics.map((topic, index) => (
              <div
                key={index}
                className="flex items-center gap-3 bg-orange-50 p-4 rounded-xl"
              >
                <AlertTriangle className="text-orange-500" size={20} />
                <span className="font-medium text-gray-700">
                  {typeof topic === "string"
                    ? topic
                    : topic.topic || topic.name || "Topic"}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-3 text-green-600">
            <CheckCircle size={22} />
            No weak topics identified. Keep practising!
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">
          Incorrect Answers
        </h2>

        {incorrectQuestions.length > 0 ? (
          <div className="space-y-4">
            {incorrectQuestions.map((item, index) => (
              <div
                key={index}
                className="border border-red-100 bg-red-50 rounded-xl p-4"
              >
                <p className="font-semibold text-gray-800">
                  {index + 1}. {item.question || "Question"}
                </p>
                <p className="text-sm text-red-600 mt-2">
                  Your answer: {item.selected_answer || "Not available"}
                </p>
                <p className="text-sm text-green-700 mt-1">
                  Correct answer: {item.correct_answer || "Not available"}
                </p>
                {item.explanation && (
                  <p className="text-sm text-gray-600 mt-2">
                    Explanation: {item.explanation}
                  </p>
                )}
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No incorrect answers recorded.</p>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        <button
          onClick={() => navigate("/plan")}
          className="bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 flex items-center gap-2"
        >
          <BookOpen size={18} />
          Generate Revision Plan
        </button>

        <button
          onClick={() => navigate("/quiz")}
          className="border border-gray-300 px-6 py-3 rounded-xl hover:bg-gray-50 flex items-center gap-2"
        >
          <RefreshCw size={18} />
          Retake Quiz
        </button>
      </div>
    </div>
  );
}

export default GapReport;

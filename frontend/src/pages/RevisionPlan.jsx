
import React, { useState } from "react";
import axios from "axios";
import {
  CalendarDays,
  Clock,
  BookOpen,
  Target,
  Loader2,
  RefreshCw,
  AlertCircle,
  CheckCircle,
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

function RevisionPlan() {
  const [availableHours, setAvailableHours] = useState(3);
  const [studyDays, setStudyDays] = useState(7);
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const generatePlan = async () => {
    setLoading(true);
    setError("");
    setPlan(null);

    try {
      const saved = localStorage.getItem("gapfinderEvaluation");

      if (!saved) {
        setError("Please complete your diagnostic quiz before generating a revision plan.");
        setLoading(false);
        return;
      }

      const evaluation = JSON.parse(saved);

      const response = await axios.post(`${API_URL}/api/revision-plan`, {
        weak_topics: evaluation.weak_topics || [],
        topic_report: evaluation.topic_report || {},
        available_hours: Number(availableHours),
        study_days: Number(studyDays),
      });

      setPlan(response.data);
      localStorage.setItem(
        "gapfinderRevisionPlan",
        JSON.stringify(response.data)
      );
    } catch (err) {
      console.error("Revision plan error:", err);
      setError(
        err.response?.data?.detail ||
          "Unable to generate the revision plan. Please check that the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  const planContent = plan?.revision_plan || plan?.plan || plan;

  const days = Array.isArray(planContent)
    ? planContent
    : Array.isArray(planContent?.days)
    ? planContent.days
    : Array.isArray(planContent?.schedule)
    ? planContent.schedule
    : [];

  return (
    <div className="p-6 md:p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800">
          Personalized Revision Plan
        </h1>
        <p className="text-gray-500 mt-2">
          Get an adaptive study schedule based on your learning gaps.
        </p>
      </div>

      <div className="bg-white rounded-2xl border shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-800 mb-5">
          Your Study Preferences
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block font-medium text-gray-700 mb-2">
              <Clock size={17} className="inline mr-2" />
              Study hours per day
            </label>
            <select
              value={availableHours}
              onChange={(e) => setAvailableHours(e.target.value)}
              className="w-full border rounded-xl p-3 bg-white"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((hours) => (
                <option key={hours} value={hours}>
                  {hours} {hours === 1 ? "hour" : "hours"}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-medium text-gray-700 mb-2">
              <CalendarDays size={17} className="inline mr-2" />
              Revision duration
            </label>
            <select
              value={studyDays}
              onChange={(e) => setStudyDays(e.target.value)}
              className="w-full border rounded-xl p-3 bg-white"
            >
              {[3, 5, 7, 10, 14, 21, 30].map((days) => (
                <option key={days} value={days}>
                  {days} days
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          onClick={generatePlan}
          disabled={loading}
          className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700 disabled:opacity-60 flex items-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="animate-spin" size={19} />
              Generating your plan...
            </>
          ) : (
            <>
              <Target size={19} />
              Generate My Revision Plan
            </>
          )}
        </button>

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex gap-2">
            <AlertCircle size={20} className="shrink-0" />
            {error}
          </div>
        )}
      </div>

      {plan && (
        <div className="space-y-5">
          <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex gap-3">
            <CheckCircle className="text-green-600 shrink-0" />
            <p className="text-green-800 font-medium">
              Your personalized revision plan has been generated!
            </p>
          </div>

          {planContent?.summary && (
            <div className="bg-white border rounded-2xl p-6">
              <h2 className="font-bold text-xl mb-2">Plan Summary</h2>
              <p className="text-gray-600">{planContent.summary}</p>
            </div>
          )}

          {days.length > 0 ? (
            <div className="space-y-4">
              {days.map((day, index) => (
                <div
                  key={index}
                  className="bg-white border rounded-2xl p-6 shadow-sm"
                >
                  <div className="flex items-center gap-3 mb-4">
                    <div className="bg-blue-100 text-blue-700 rounded-xl p-3">
                      <CalendarDays size={22} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg text-gray-800">
                        {day.day || day.title || `Day ${index + 1}`}
                      </h3>
                      {day.duration && (
                        <p className="text-sm text-gray-500">
                          {day.duration}
                        </p>
                      )}
                    </div>
                  </div>

                  {day.focus && (
                    <p className="text-blue-700 font-medium mb-3">
                      Focus: {day.focus}
                    </p>
                  )}

                  {Array.isArray(day.tasks) ? (
                    <ul className="space-y-2">
                      {day.tasks.map((task, taskIndex) => (
                        <li
                          key={taskIndex}
                          className="flex gap-2 text-gray-700"
                        >
                          <CheckCircle
                            size={18}
                            className="text-green-500 shrink-0 mt-1"
                          />
                          {typeof task === "string"
                            ? task
                            : task.activity || task.task || JSON.stringify(task)}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-gray-700 whitespace-pre-wrap">
                      {day.description || day.activity || ""}
                    </p>
                  )}

                  {day.goal && (
                    <div className="mt-4 bg-blue-50 rounded-xl p-3 text-sm text-blue-800">
                      <strong>Daily goal:</strong> {day.goal}
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border rounded-2xl p-6">
              <h2 className="text-xl font-bold mb-3">Generated Plan</h2>
              <pre className="whitespace-pre-wrap text-sm text-gray-700">
                {JSON.stringify(planContent, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default RevisionPlan;

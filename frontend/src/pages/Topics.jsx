
import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Search,
  ChevronDown,
  ChevronRight,
  CheckCircle2,
  AlertCircle,
  CircleDashed,
  Brain,
  Sparkles,
  RefreshCw,
  FileText,
} from "lucide-react";

function getPercentage(value) {
  if (typeof value === "number") return value;

  if (value && typeof value === "object") {
    if (typeof value.accuracy === "number") {
      return value.accuracy <= 1
        ? value.accuracy * 100
        : value.accuracy;
    }

    if (typeof value.percentage === "number") {
      return value.percentage;
    }

    const correct = Number(value.correct ?? value.correct_answers ?? 0);
    const total = Number(value.total ?? value.total_questions ?? 0);

    if (total > 0) return (correct / total) * 100;
  }

  return null;
}

function getStatus(percentage) {
  if (percentage >= 80) return "Strong";
  if (percentage >= 50) return "Medium";
  return "Weak";
}

function buildTopics(evaluation) {
  if (!evaluation) return [];

  const report =
    evaluation.topic_report ||
    evaluation.topic_performance ||
    evaluation.topic_wise_performance ||
    {};

  let entries = [];

  if (Array.isArray(report)) {
    entries = report.map((item) => [
      item.topic || item.name || item.subject || "Topic",
      item,
    ]);
  } else if (typeof report === "object") {
    entries = Object.entries(report);
  }

  return entries
    .map(([name, details]) => {
      const percentage = getPercentage(details);

      if (!name || percentage === null) return null;

      return {
        name,
        percentage: Math.max(0, Math.min(100, percentage)),
        status: getStatus(percentage),
      };
    })
    .filter(Boolean);
}

function Topics() {
  const [search, setSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [topics, setTopics] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [expanded, setExpanded] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");
  const [loading, setLoading] = useState(false);

  const generateTopicMap = () => {
    setLoading(true);

    try {
      const savedEvaluation = localStorage.getItem("gapfinderEvaluation");

      if (savedEvaluation) {
        const evaluation = JSON.parse(savedEvaluation);
        setTopics(buildTopics(evaluation));
      } else {
        setTopics([]);
      }

      setLastUpdated(new Date().toLocaleTimeString());
    } catch (error) {
      console.error("Unable to generate topic map:", error);
      setTopics([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    generateTopicMap();

    const savedDocuments = async () => {
      try {
        const response = await fetch("http://127.0.0.1:8000/api/documents");

        if (response.ok) {
          const data = await response.json();
          setDocuments(
            Array.isArray(data)
              ? data
              : data.documents || data.items || []
          );
        }
      } catch (error) {
        console.log("Document information is not available yet.");
      }
    };

    savedDocuments();
  }, []);

  const filteredTopics = useMemo(() => {
    return topics.filter((topic) => {
      const matchesSearch = topic.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        selectedStatus === "All" || topic.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [topics, search, selectedStatus]);

  const totalTopics = topics.length;
  const weakTopics = topics.filter((topic) => topic.status === "Weak").length;
  const strongTopics = topics.filter((topic) => topic.status === "Strong").length;
  const mediumTopics = topics.filter((topic) => topic.status === "Medium").length;

  const getStatusStyle = (status) => {
    if (status === "Strong") return "bg-emerald-50 text-emerald-700";
    if (status === "Medium") return "bg-amber-50 text-amber-700";
    return "bg-red-50 text-red-700";
  };

  const getStatusIcon = (status) => {
    if (status === "Strong") return CheckCircle2;
    if (status === "Medium") return CircleDashed;
    return AlertCircle;
  };

  return (
    <div className="min-h-screen bg-slate-50 p-5 md:p-8">
      <div className="mx-auto max-w-6xl">

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-indigo-600">
              YOUR LEARNING STRUCTURE
            </p>
            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Topic Mapping
            </h1>
            <p className="mt-2 text-slate-500">
              Explore topics and identify your learning strengths and gaps.
            </p>
          </div>

          <button
            onClick={generateTopicMap}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? (
              <RefreshCw size={18} className="animate-spin" />
            ) : (
              <Sparkles size={18} />
            )}
            Generate Topic Map
          </button>
        </div>

        <div className="mb-6 flex items-start gap-4 rounded-2xl bg-indigo-50 p-5">
          <Brain className="mt-1 shrink-0 text-indigo-600" size={25} />
          <div>
            <h3 className="font-bold text-indigo-900">
              Your personalized knowledge map
            </h3>
            <p className="mt-1 text-sm text-indigo-800">
              Topics and learning statuses are calculated from your latest
              quiz evaluation. Strong: 80% or above, Medium: 50–79%,
              Weak: below 50%.
            </p>
            {lastUpdated && (
              <p className="mt-2 text-xs text-indigo-600">
                Last updated: {lastUpdated}
              </p>
            )}
          </div>
        </div>

        <div className="mb-6 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <BookOpen className="text-indigo-600" size={23} />
            <h2 className="mt-3 text-3xl font-bold">
              {topics.length > 0 ? 1 : 0}
            </h2>
            <p className="text-sm text-slate-500">Analyzed Study Groups</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <CheckCircle2 className="text-emerald-600" size={23} />
            <h2 className="mt-3 text-3xl font-bold">{totalTopics}</h2>
            <p className="text-sm text-slate-500">Analyzed Topics</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <AlertCircle className="text-red-600" size={23} />
            <h2 className="mt-3 text-3xl font-bold">{weakTopics}</h2>
            <p className="text-sm text-slate-500">Weak Topics</p>
          </div>
        </div>

        {topics.length > 0 && (
          <div className="mb-6 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4">
              <p className="text-2xl font-bold text-emerald-700">
                {strongTopics}
              </p>
              <p className="text-sm text-emerald-700">Strong</p>
            </div>
            <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
              <p className="text-2xl font-bold text-amber-700">
                {mediumTopics}
              </p>
              <p className="text-sm text-amber-700">Medium</p>
            </div>
            <div className="rounded-xl border border-red-100 bg-red-50 p-4">
              <p className="text-2xl font-bold text-red-700">
                {weakTopics}
              </p>
              <p className="text-sm text-red-700">Weak</p>
            </div>
          </div>
        )}

        <div className="mb-6 flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="absolute left-4 top-3.5 text-slate-400"
              size={19}
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search topics..."
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 outline-none focus:border-indigo-500"
            />
          </div>

          <select
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-indigo-500"
          >
            <option value="All">All Topics</option>
            <option value="Weak">Weak</option>
            <option value="Medium">Medium</option>
            <option value="Strong">Strong</option>
          </select>
        </div>

        {topics.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
            <FileText className="mx-auto text-indigo-500" size={38} />
            <h3 className="mt-4 text-lg font-bold text-slate-900">
              No analyzed topics yet
            </h3>
            <p className="mx-auto mt-2 max-w-lg text-sm text-slate-500">
              {documents.length > 0
                ? "Your study material is uploaded. Generate and complete a diagnostic quiz to analyze your topic-wise performance."
                : "Upload your study material, generate a diagnostic quiz, and submit your answers. Your topic map will be created from the evaluation."}
            </p>
            <p className="mt-3 text-xs text-slate-400">
              Topic mapping uses your saved quiz evaluation.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex w-full items-center justify-between gap-4 p-5 text-left hover:bg-slate-50"
            >
              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-indigo-50 p-3">
                  <BookOpen className="text-indigo-600" size={23} />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">
                    Topics from your quiz evaluation
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {filteredTopics.length} matching topics
                  </p>
                </div>
              </div>

              {expanded ? (
                <ChevronDown className="text-slate-500" />
              ) : (
                <ChevronRight className="text-slate-500" />
              )}
            </button>

            {expanded && (
              <div className="border-t border-slate-100 p-5">
                {filteredTopics.length === 0 ? (
                  <p className="text-sm text-slate-400">
                    No topics match your search or selected filter.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {filteredTopics.map((topic) => {
                      const StatusIcon = getStatusIcon(topic.status);

                      return (
                        <div
                          key={topic.name}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 p-4"
                        >
                          <div className="flex items-center gap-3">
                            <StatusIcon
                              size={19}
                              className={
                                topic.status === "Strong"
                                  ? "text-emerald-600"
                                  : topic.status === "Medium"
                                  ? "text-amber-600"
                                  : "text-red-600"
                              }
                            />
                            <div>
                              <p className="text-sm font-medium text-slate-900">
                                {topic.name}
                              </p>
                              <p className="mt-1 text-xs text-slate-500">
                                {topic.percentage.toFixed(1)}% performance
                              </p>
                            </div>
                          </div>

                          <span
                            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusStyle(
                              topic.status
                            )}`}
                          >
                            {topic.status}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <p className="mt-8 text-center text-xs text-slate-400">
          GapFinder AI · Your knowledge, organized intelligently.
        </p>
      </div>
    </div>
  );
}

export default Topics;

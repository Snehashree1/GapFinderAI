
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  BookOpen,
  FileText,
  Brain,
  Target,
  CalendarDays,
  TrendingUp,
  Bot,
  Sparkles,
  ArrowUpRight,
  Upload,
  Clock3,
  ChevronRight,
  Menu,
  X,
  GraduationCap,
  Zap,
} from "lucide-react";

import {
  BrowserRouter,
  Routes,
  Route,
  useNavigate,
  useLocation,
} from "react-router-dom";

import axios from "axios";

import UploadPage from "./pages/Upload";
import Topics from "./pages/Topics";
import Quiz from "./pages/Quiz";
import GapReport from "./pages/GapReport";
import RevisionPlan from "./pages/RevisionPlan";
import Progress from "./pages/Progress";
import StudyAssistant from "./pages/StudyAssistant";

const API_URL = "http://127.0.0.1:8000";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard, path: "/" },
  { name: "My Materials", icon: FileText, path: "/upload" },
  { name: "Topic Map", icon: BookOpen, path: "/topics" },
  { name: "Diagnostic Quiz", icon: Brain, path: "/quiz" },
  { name: "Gap Report", icon: Target, path: "/gaps" },
  { name: "Revision Plan", icon: CalendarDays, path: "/plan" },
  { name: "My Progress", icon: TrendingUp, path: "/progress" },
  { name: "AI Study Assistant", icon: Bot, path: "/assistant" },
];

function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [evaluation, setEvaluation] = useState(null);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    const loadDashboard = () => {
      try {
        const latest = JSON.parse(
          localStorage.getItem("gapfinderEvaluation") || "null"
        );
        const savedHistory = JSON.parse(
          localStorage.getItem("gapfinderEvaluationHistory") || "[]"
        );

        setEvaluation(latest);
        setHistory(Array.isArray(savedHistory) ? savedHistory : []);
      } catch {
        setEvaluation(null);
        setHistory([]);
      }
    };

    loadDashboard();

    axios
      .get(`${API_URL}/api/documents`)
      .then((response) => {
        const data = response.data;
        const list = Array.isArray(data)
          ? data
          : data.documents || data.items || [];
        setDocuments(list);
      })
      .catch(() => setDocuments([]));
  }, [location.pathname]);

  const getScore = (item) => {
    const score = Number(item?.score ?? item?.percentage ?? 0);
    return Number.isFinite(score) ? score : 0;
  };

  const completedQuizzes = history.length || (evaluation ? 1 : 0);

  const scores = history.length
    ? history.map(getScore)
    : evaluation
      ? [getScore(evaluation)]
      : [];

  const averageScore = scores.length
    ? Math.round(
        scores.reduce((total, score) => total + score, 0) / scores.length
      )
    : null;

  const topicData =
    evaluation?.topic_report ||
    evaluation?.topic_performance ||
    evaluation?.topic_wise_performance ||
    {};

  const topics = Object.entries(topicData)
    .map(([name, data]) => {
      const score =
        typeof data === "number"
          ? data
          : Number(data?.percentage ?? data?.score ?? 0);

      return {
        name,
        score: Math.max(0, Math.min(100, score || 0)),
        status:
          score >= 80 ? "Strong" : score >= 50 ? "Medium" : "Needs work",
      };
    })
    .sort((a, b) => a.score - b.score)
    .slice(0, 5);

  const stats = [
    {
      title: "Materials Uploaded",
      value: documents.length,
      subtitle: "Your study resources",
      icon: FileText,
      color: "from-blue-500 to-cyan-400",
    },
    {
      title: "Topics Identified",
      value: Object.keys(topicData).length,
      subtitle: "From your latest assessment",
      icon: BookOpen,
      color: "from-violet-500 to-fuchsia-400",
    },
    {
      title: "Average Score",
      value: averageScore === null ? "—" : `${averageScore}%`,
      subtitle: "Your quiz performance",
      icon: Target,
      color: "from-emerald-500 to-teal-400",
    },
    {
      title: "Quizzes Completed",
      value: completedQuizzes,
      subtitle: "Saved assessments",
      icon: TrendingUp,
      color: "from-orange-500 to-pink-400",
    },
  ];

  const quickActions = [
    {
      title: "Upload Materials",
      description: "Add notes, textbooks and syllabus",
      icon: Upload,
      color: "text-cyan-300 bg-cyan-400/10 border-cyan-400/20",
      path: "/upload",
    },
    {
      title: "Take Diagnostic Quiz",
      description: "Discover what you know",
      icon: Brain,
      color: "text-violet-300 bg-violet-400/10 border-violet-400/20",
      path: "/quiz",
    },
    {
      title: "View Gap Report",
      description: "Explore your learning gaps",
      icon: Target,
      color: "text-orange-300 bg-orange-400/10 border-orange-400/20",
      path: "/gaps",
    },
    {
      title: "Ask AI Assistant",
      description: "Get help with difficult concepts",
      icon: Bot,
      color: "text-emerald-300 bg-emerald-400/10 border-emerald-400/20",
      path: "/assistant",
    },
  ];

  const goTo = (path) => {
    navigate(path);
    setMobileMenu(false);
  };

  const SidebarContent = () => (
    <>
      <div className="flex items-center gap-3 px-2 py-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-300/20 bg-gradient-to-br from-violet-500 to-indigo-600 text-white shadow-lg shadow-violet-950/50">
          <GraduationCap size={27} strokeWidth={2.1} />
        </div>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white">
            GapFinder<span className="text-violet-400"> AI</span>
          </h1>
          <p className="text-[10px] font-bold tracking-[0.2em] text-slate-500">
            LEARN SMARTER
          </p>
        </div>
      </div>

      <div className="mt-9">
        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
          Workspace
        </p>

        <nav className="space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <button
                key={item.path}
                onClick={() => goTo(item.path)}
                className={`group flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-sm font-semibold transition-all duration-200 ${
                  active
                    ? "border border-violet-400/20 bg-gradient-to-r from-violet-600/30 to-indigo-600/20 text-white shadow-lg shadow-violet-950/20"
                    : "border border-transparent text-slate-400 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <Icon
                  size={19}
                  className={
                    active
                      ? "text-violet-300"
                      : "text-slate-500 group-hover:text-violet-300"
                  }
                />
                <span className="flex-1">{item.name}</span>
                {active && (
                  <ChevronRight size={16} className="text-violet-300" />
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="mt-auto rounded-2xl border border-violet-400/20 bg-gradient-to-br from-violet-600/20 to-indigo-600/10 p-4">
        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-violet-400/15 text-violet-300">
          <Sparkles size={19} />
        </div>
        <h3 className="text-sm font-bold text-white">Keep learning!</h3>
        <p className="mt-1 text-xs leading-relaxed text-slate-400">
          Small improvements every day lead to big achievements.
        </p>
        <button
          onClick={() => goTo("/plan")}
          className="mt-4 flex w-full items-center justify-between rounded-lg border border-white/10 bg-white/10 px-3 py-2 text-xs font-semibold text-violet-100 transition hover:bg-white/15"
        >
          View revision plan <ArrowUpRight size={15} />
        </button>
      </div>

      <div className="mt-5 border-t border-white/[0.07] pt-4">
        <p className="text-center text-[10px] text-slate-600">
          GapFinder AI · Your learning companion
        </p>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#080b18] text-slate-100 lg:flex">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -left-40 top-0 h-96 w-96 rounded-full bg-violet-700/10 blur-[130px]" />
        <div className="absolute right-0 top-1/3 h-96 w-96 rounded-full bg-blue-600/10 blur-[140px]" />
      </div>

      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[265px] flex-col border-r border-white/[0.07] bg-[#0d1122] px-5 py-5 lg:flex">
        <SidebarContent />
      </aside>

      {/* Mobile Header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/[0.08] bg-[#0d1122]/95 px-5 py-3 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-indigo-600 text-white">
            <GraduationCap size={22} />
          </div>
          <span className="font-extrabold text-white">
            GapFinder <span className="text-violet-400">AI</span>
          </span>
        </div>
        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300"
          aria-label="Toggle menu"
        >
          {mobileMenu ? <X size={21} /> : <Menu size={21} />}
        </button>
      </header>

      {/* Mobile Menu */}
      {mobileMenu && (
        <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden">
          <div className="flex h-full w-[285px] flex-col border-r border-white/10 bg-[#0d1122] p-5 shadow-2xl">
            <div className="mb-4 flex justify-end">
              <button
                onClick={() => setMobileMenu(false)}
                aria-label="Close menu"
                className="text-slate-300"
              >
                <X size={22} />
              </button>
            </div>
            <SidebarContent />
          </div>
        </div>
      )}

      <main className="relative z-10 min-w-0 flex-1 px-4 py-6 sm:px-7 lg:ml-[265px] lg:px-9 lg:py-8">
        {/* Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-1 text-sm font-medium text-violet-300">
              Welcome back 👋
            </p>
            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Your Learning Dashboard
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Understand your strengths. Discover your gaps. Improve every day.
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-2xl border border-white/[0.08] bg-[#11172a] px-3 py-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-violet-500 to-indigo-600 text-sm font-bold text-white">
              S
            </div>
            <div>
              <p className="text-sm font-bold text-white">Student</p>
              <p className="text-[11px] text-slate-500">Learning account</p>
            </div>
          </div>
        </div>

        {/* Hero Banner */}
        <section className="relative mb-8 overflow-hidden rounded-3xl border border-violet-300/20 bg-gradient-to-br from-[#38217c] via-[#30206d] to-[#142b59] p-6 shadow-2xl shadow-violet-950/30 sm:p-8">
          <div className="pointer-events-none absolute -right-10 -top-24 h-72 w-72 rounded-full border-[35px] border-white/[0.07]" />
          <div className="pointer-events-none absolute -bottom-28 right-40 h-64 w-64 rounded-full bg-violet-400/10 blur-3xl" />
          <div className="pointer-events-none absolute right-1/3 top-0 h-40 w-40 rounded-full bg-cyan-400/10 blur-3xl" />

          <div className="relative z-10 max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-violet-200/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-violet-100">
              <Sparkles size={14} /> AI-powered personalized learning
            </div>
            <h2 className="text-2xl font-extrabold leading-tight text-white sm:text-3xl">
              Discover what you don't know.
              <br />
              <span className="text-cyan-200">
                Learn what matters most.
              </span>
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-violet-100/80 sm:text-base">
              Upload your study material, take a diagnostic quiz, and let
              GapFinder AI help you build a smarter learning path.
            </p>
            <button
              onClick={() => goTo("/upload")}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-violet-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-violet-50"
            >
              Get started <ArrowUpRight size={17} />
            </button>
          </div>
          <div className="absolute bottom-4 right-8 hidden text-white/10 sm:block">
            <GraduationCap size={145} strokeWidth={1.1} />
          </div>
        </section>

        {/* Statistics */}
        <section className="mb-8">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-extrabold text-white">
                Your Overview
              </h3>
              <p className="text-xs text-slate-500">
                Based on your available learning data
              </p>
            </div>
            <button
              onClick={() => goTo("/progress")}
              className="text-xs font-bold text-violet-300 transition hover:text-cyan-300"
            >
              View progress <ArrowUpRight size={13} className="ml-1 inline" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="group rounded-2xl border border-white/[0.08] bg-[#11172a] p-5 shadow-lg shadow-black/10 transition-all duration-200 hover:-translate-y-1 hover:border-violet-400/30 hover:bg-[#151c33]"
                >
                  <div className="flex items-center justify-between">
                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${stat.color} text-white shadow-lg`}>
                      <Icon size={21} />
                    </div>
                    <ArrowUpRight
                      size={17}
                      className="text-slate-600 transition group-hover:text-violet-300"
                    />
                  </div>
                  <p className="mt-5 text-2xl font-extrabold tracking-tight text-white">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-slate-200">
                    {stat.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {stat.subtitle}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Dashboard Content */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Topic Performance */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#11172a] p-5 shadow-lg shadow-black/10 sm:p-6 xl:col-span-2">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  Topic Performance
                </h3>
                <p className="mt-1 text-xs text-slate-500">
                  Your latest topic-wise assessment results
                </p>
              </div>
              <div className="rounded-xl border border-violet-400/20 bg-violet-400/10 p-2.5 text-violet-300">
                <TrendingUp size={20} />
              </div>
            </div>

            {topics.length > 0 ? (
              <div className="space-y-5">
                {topics.map((topic) => (
                  <div key={topic.name}>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-300">
                        {topic.name}
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                            topic.status === "Strong"
                              ? "bg-emerald-400/10 text-emerald-300"
                              : topic.status === "Medium"
                                ? "bg-amber-400/10 text-amber-300"
                                : "bg-rose-400/10 text-rose-300"
                          }`}
                        >
                          {topic.status}
                        </span>
                        <span className="w-10 text-right text-sm font-extrabold text-white">
                          {Math.round(topic.score)}%
                        </span>
                      </div>
                    </div>
                    <div className="h-2.5 overflow-hidden rounded-full bg-slate-800">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${
                          topic.status === "Strong"
                            ? "bg-gradient-to-r from-emerald-400 to-teal-300"
                            : topic.status === "Medium"
                              ? "bg-gradient-to-r from-amber-400 to-orange-300"
                              : "bg-gradient-to-r from-rose-400 to-pink-400"
                        }`}
                        style={{ width: `${topic.score}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-700 bg-slate-900/50 px-5 py-12 text-center">
                <div className="mb-3 rounded-2xl border border-violet-400/20 bg-violet-400/10 p-4 text-violet-300">
                  <BookOpen size={28} />
                </div>
                <h4 className="font-bold text-white">
                  Your topic map is waiting
                </h4>
                <p className="mt-2 max-w-sm text-xs leading-relaxed text-slate-500">
                  Complete a diagnostic quiz to see your topic-wise strengths
                  and areas that need improvement.
                </p>
                <button
                  onClick={() => goTo("/quiz")}
                  className="mt-5 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-violet-500"
                >
                  Take a quiz
                </button>
              </div>
            )}

            <button
              onClick={() => goTo("/topics")}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-white/[0.08] py-3 text-xs font-bold text-violet-300 transition hover:border-violet-400/30 hover:bg-violet-400/5"
            >
              Explore complete topic map <ChevronRight size={15} />
            </button>
          </section>

          {/* Quick Actions */}
          <section className="rounded-2xl border border-white/[0.08] bg-[#11172a] p-5 shadow-lg shadow-black/10 sm:p-6">
            <div className="mb-5">
              <h3 className="text-lg font-extrabold text-white">
                Quick Actions
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Continue your learning journey
              </p>
            </div>

            <div className="space-y-3">
              {quickActions.map((action) => {
                const Icon = action.icon;

                return (
                  <button
                    key={action.path}
                    onClick={() => goTo(action.path)}
                    className="group flex w-full items-center gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3 text-left transition-all hover:border-violet-400/30 hover:bg-violet-400/[0.05]"
                  >
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border ${action.color}`}>
                      <Icon size={20} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-slate-200">
                        {action.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-slate-500">
                        {action.description}
                      </p>
                    </div>
                    <ChevronRight
                      size={17}
                      className="text-slate-600 transition group-hover:translate-x-1 group-hover:text-violet-300"
                    />
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Learning Status */}
        <section className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
          <button
            onClick={() => goTo("/plan")}
            className="flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-[#11172a] p-5 text-left shadow-lg transition hover:-translate-y-0.5 hover:border-violet-400/30"
          >
            <div className="rounded-xl border border-violet-400/20 bg-violet-400/10 p-3 text-violet-300">
              <CalendarDays size={24} />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-white">
                Personalized Revision Plan
              </h4>
              <p className="mt-1 text-xs text-slate-500">
                Focus on the concepts that need your attention.
              </p>
            </div>
            <ArrowUpRight size={18} className="text-slate-500" />
          </button>

          <button
            onClick={() => goTo("/assistant")}
            className="flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-[#11172a] p-5 text-left shadow-lg transition hover:-translate-y-0.5 hover:border-emerald-400/30"
          >
            <div className="rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-emerald-300">
              <Zap size={24} />
            </div>
            <div className="flex-1">
              <h4 className="text-sm font-bold text-white">
                AI Study Assistant
              </h4>
              <p className="mt-1 text-xs text-slate-500">
                Ask questions and understand difficult topics.
              </p>
            </div>
            <ArrowUpRight size={18} className="text-slate-500" />
          </button>
        </section>

        <footer className="mt-9 flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] py-5 text-[11px] text-slate-600">
          <span>© 2026 GapFinder AI · Personalized Learning Platform</span>
          <span className="flex items-center gap-1">
            <Clock3 size={12} /> Your learning journey starts here
          </span>
        </footer>
      </main>
    </div>
  );
}

function MainApp() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/upload" element={<UploadPage />} />
        <Route path="/topics" element={<Topics />} />
        <Route path="/quiz" element={<Quiz />} />
        <Route path="/gaps" element={<GapReport />} />
        <Route path="/plan" element={<RevisionPlan />} />
        <Route path="/progress" element={<Progress />} />
        <Route path="/assistant" element={<StudyAssistant />} />
        <Route path="*" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

export default MainApp;

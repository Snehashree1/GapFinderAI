
import { useMemo, useState } from "react";
import {
  TrendingUp,
  Target,
  Brain,
  BookOpen,
  Award,
  CalendarDays,
  CheckCircle2,
  Clock,
  BarChart3,
  AlertCircle,
} from "lucide-react";

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function Progress() {
  const [period, setPeriod] = useState("All Time");

  const evaluation = readStorage("gapfinderEvaluation", null);
  const history = readStorage("gapfinderEvaluationHistory", []);

  const attempts = useMemo(() => {
    const saved = Array.isArray(history) ? history : [];

    if (saved.length > 0) {
      return saved;
    }

    return evaluation ? [evaluation] : [];
  }, [history, evaluation]);

  const latest = attempts.length
    ? attempts[attempts.length - 1]
    : null;

  const average = attempts.length
    ? Math.round(
        attempts.reduce(
          (sum, item) =>
            sum + Number(item.percentage ?? 0),
          0
        ) / attempts.length
      )
    : 0;

  const topicReport = latest?.topic_report || {};

  const topics = Object.entries(topicReport).map(
    ([name, report]) => ({
      name,
      score: Number(report.percentage ?? 0),
      correct: Number(report.correct ?? 0),
      total: Number(report.total ?? 0),
    })
  );

  const previousAverage =
    attempts.length > 1
      ? Number(attempts[attempts.length - 2].percentage ?? 0)
      : null;

  const improvement =
    previousAverage !== null
      ? Math.round(average - previousAverage)
      : null;

  const quizCount = attempts.length;

  const correctAnswers = latest?.correct_answers ?? 0;
  const totalQuestions = latest?.total_questions ?? 0;

  const weeklyData = attempts.slice(-7).map(
    (item, index) => ({
      label: item.date
        ? new Date(item.date).toLocaleDateString(
            "en-IN",
            { weekday: "short" }
          )
        : `Quiz ${index + 1}`,
      score: Number(item.percentage ?? 0),
    })
  );

  const studyHours = readStorage("gapfinderStudyHours", null);

  const achievements = [
    {
      title: "First Quiz Completed",
      description: "Start your learning journey",
      achieved: quizCount >= 1,
    },
    {
      title: "10 Quizzes Completed",
      description: "Consistent diagnostic practice",
      achieved: quizCount >= 10,
    },
    {
      title: "Performance Improved",
      description: "Your latest average is higher",
      achieved: improvement !== null && improvement > 0,
    },
    {
      title: "Revision Plan Generated",
      description: "A personalized revision plan is saved",
      achieved: Boolean(
        readStorage("gapfinderRevisionPlan", null)
      ),
    },
  ];

  const filteredTopics = topics;

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-8">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <p className="mb-2 text-sm font-medium text-indigo-600">
              LEARNING ANALYTICS
            </p>

            <h1 className="text-3xl font-bold text-slate-900">
              My Learning Progress
            </h1>

            <p className="mt-2 text-slate-500">
              Monitor your actual quiz performance and learning progress.
            </p>
          </div>

          <select
            value={period}
            onChange={(event) => setPeriod(event.target.value)}
            className="rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none"
          >
            <option>Weekly</option>
            <option>Monthly</option>
            <option>All Time</option>
          </select>
        </div>

        {/* No quiz message */}
        {!latest && (
          <div className="mb-8 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-5">
            <AlertCircle className="mt-1 text-amber-600" size={22} />
            <div>
              <h3 className="font-semibold text-amber-900">
                No quiz results available yet
              </h3>
              <p className="mt-1 text-sm text-amber-800">
                Complete a diagnostic quiz and submit your answers.
                Your actual performance will appear here.
              </p>
            </div>
          </div>
        )}

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[
            {
              label: "Overall Performance",
              value: latest ? `${average}%` : "--",
              icon: Target,
              color: "text-indigo-600",
            },
            {
              label: "Average Improvement",
              value:
                improvement === null
                  ? "--"
                  : `${improvement > 0 ? "+" : ""}${improvement}%`,
              icon: TrendingUp,
              color: "text-green-600",
            },
            {
              label: "Quizzes Completed",
              value: quizCount,
              icon: Brain,
              color: "text-purple-600",
            },
            {
              label: "Study Hours",
              value:
                studyHours !== null
                  ? Number(studyHours).toFixed(1)
                  : "Not tracked",
              icon: Clock,
              color: "text-amber-600",
            },
          ].map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm text-slate-500">
                    {stat.label}
                  </p>
                  <Icon className={stat.color} size={22} />
                </div>

                <h2 className="text-3xl font-bold text-slate-900">
                  {stat.value}
                </h2>
              </div>
            );
          })}
        </div>

        {/* Quiz performance */}
        <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-3">

          <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">
                  Quiz Performance
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your saved diagnostic quiz results
                </p>
              </div>

              <BarChart3 className="text-indigo-600" size={22} />
            </div>

            {weeklyData.length > 0 ? (
              <>
                <div className="flex h-64 items-end justify-around gap-3 border-b border-slate-200 px-2">
                  {weeklyData.map((item, index) => (
                    <div
                      key={`${item.label}-${index}`}
                      className="flex h-full flex-1 flex-col items-center justify-end gap-2"
                    >
                      <span className="text-xs font-semibold text-slate-600">
                        {item.score}%
                      </span>

                      <div
                        className="w-full max-w-12 rounded-t-lg bg-indigo-500 transition-all hover:bg-indigo-700"
                        style={{
                          height: `${Math.max(item.score, 2)}%`,
                        }}
                      />

                      <span className="mb-2 text-xs text-slate-500">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>

                <p className="mt-3 text-xs text-slate-400">
                  Showing saved quiz attempts, not assumed daily scores.
                </p>
              </>
            ) : (
              <p className="py-16 text-center text-sm text-slate-500">
                Your quiz performance chart will appear after completing a quiz.
              </p>
            )}

            {latest && (
              <div className="mt-5 grid grid-cols-2 gap-4">
                <div className="rounded-xl bg-indigo-50 p-4">
                  <p className="text-sm text-slate-500">
                    Latest quiz score
                  </p>
                  <p className="mt-1 text-2xl font-bold text-indigo-700">
                    {latest.percentage ?? 0}%
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-4">
                  <p className="text-sm text-slate-500">
                    Correct answers
                  </p>
                  <p className="mt-1 text-2xl font-bold text-green-700">
                    {correctAnswers}/{totalQuestions}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Achievements */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-amber-50 p-3">
                <Award className="text-amber-600" size={23} />
              </div>

              <div>
                <h2 className="font-semibold text-slate-900">
                  Learning Achievement
                </h2>
                <p className="text-xs text-slate-500">
                  Your milestones
                </p>
              </div>
            </div>

            <div className="space-y-5">
              {achievements.map((achievement) => (
                <div
                  key={achievement.title}
                  className="flex items-start gap-3"
                >
                  <CheckCircle2
                    className={`mt-0.5 ${
                      achievement.achieved
                        ? "text-green-600"
                        : "text-slate-300"
                    }`}
                    size={20}
                  />

                  <div>
                    <p className="text-sm font-medium text-slate-800">
                      {achievement.title}
                    </p>

                    <p className="text-xs text-slate-500">
                      {achievement.achieved
                        ? achievement.description
                        : "Not achieved yet"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Topic performance */}
        <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="mb-6 flex items-center gap-3">
            <BookOpen className="text-indigo-600" size={22} />

            <div>
              <h2 className="font-semibold text-slate-900">
                Topic-wise Performance
              </h2>

              <p className="mt-1 text-sm text-slate-500">
                Your latest quiz performance for each topic.
              </p>
            </div>
          </div>

          {filteredTopics.length > 0 ? (
            <div className="space-y-6">
              {filteredTopics.map((topic) => (
                <div key={topic.name}>
                  <div className="mb-2 flex flex-wrap justify-between gap-2">
                    <span className="text-sm font-medium text-slate-700">
                      {topic.name}
                    </span>

                    <span
                      className={`text-sm font-semibold ${
                        topic.score >= 60
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {topic.score}%
                    </span>
                  </div>

                  <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        topic.score >= 60
                          ? "bg-indigo-600"
                          : "bg-red-500"
                      }`}
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, topic.score)
                        )}%`,
                      }}
                    />
                  </div>

                  <div className="mt-2 flex justify-between text-xs text-slate-500">
                    <span>
                      Correct: {topic.correct}/{topic.total}
                    </span>

                    <span>
                      {topic.score < 60
                        ? "Needs improvement"
                        : "Good progress"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="py-10 text-center text-sm text-slate-500">
              Topic-wise performance will appear after quiz evaluation.
            </p>
          )}
        </div>

        {/* Footer */}
        <div className="rounded-2xl border border-indigo-100 bg-indigo-50 p-6">
          <div className="flex items-start gap-3">
            <TrendingUp className="mt-1 text-indigo-600" size={23} />

            <div>
              <h2 className="font-semibold text-indigo-950">
                Keep Improving!
              </h2>

              <p className="mt-2 text-sm leading-6 text-indigo-900">
                Regular revision and diagnostic assessments help you
                identify learning gaps. Focus on topics with lower
                scores and retake quizzes to measure your progress.
              </p>
            </div>
          </div>
        </div>

        <p className="mt-5 text-xs text-slate-400">
          Analytics are calculated from locally saved quiz evaluations.
          Historical comparisons require saved quiz history.
        </p>
      </div>
    </div>
  );
}

export default Progress;

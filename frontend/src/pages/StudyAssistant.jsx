
import { useState } from "react";
import axios from "axios";
import {
  Send,
  Bot,
  User,
  Loader2,
  BookOpen,
  AlertCircle
} from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

export default function StudyAssistant() {
  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hello! I'm GapFinder AI. Ask me anything about your uploaded study materials. I'll help you understand difficult concepts and prepare for exams."
    }
  ]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAsk = async (e) => {
    e.preventDefault();

    if (!question.trim() || loading) return;

    const currentQuestion = question.trim();

    setMessages((previous) => [
      ...previous,
      {
        role: "user",
        content: currentQuestion
      }
    ]);

    setQuestion("");
    setLoading(true);
    setError("");

    try {
      const response = await axios.post(
        `${API_URL}/api/ask`,
        {
          question: currentQuestion
        }
      );

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: response.data.answer,
          sources: response.data.sources || []
        }
      ]);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to get an answer. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto flex max-w-5xl flex-col">

        <div className="mb-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-indigo-100 p-3">
              <Bot size={28} className="text-indigo-600" />
            </div>

            <div>
              <h1 className="text-3xl font-bold text-slate-800">
                AI Study Assistant
              </h1>
              <p className="mt-1 text-slate-500">
                Your personal AI learning companion
              </p>
            </div>
          </div>
        </div>

        <div className="flex min-h-[550px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          <div className="flex items-center gap-3 border-b border-slate-200 bg-indigo-50 p-4">
            <div className="rounded-full bg-indigo-600 p-2">
              <BookOpen size={20} className="text-white" />
            </div>

            <div>
              <h2 className="font-semibold text-slate-800">
                GapFinder AI Assistant
              </h2>
              <p className="text-xs text-green-600">
                Connected to your study materials
              </p>
            </div>
          </div>

          <div className="flex-1 space-y-5 overflow-y-auto p-4 md:p-6">

            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === "user"
                    ? "flex-row-reverse"
                    : "flex-row"
                }`}
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
                    message.role === "user"
                      ? "bg-slate-700"
                      : "bg-indigo-600"
                  }`}
                >
                  {message.role === "user" ? (
                    <User size={19} className="text-white" />
                  ) : (
                    <Bot size={19} className="text-white" />
                  )}
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl p-4 ${
                    message.role === "user"
                      ? "bg-indigo-600 text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  <p className="whitespace-pre-wrap text-sm leading-7">
                    {message.content}
                  </p>

                  {message.sources?.length > 0 && (
                    <div className="mt-4 border-t border-slate-300 pt-3">
                      <p className="mb-2 text-xs font-bold">
                        Sources used:
                      </p>

                      {message.sources.map((source, sourceIndex) => (
                        <p
                          key={sourceIndex}
                          className="text-xs"
                        >
                          • {source.filename}, chunk {source.chunk_number}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-3">
                <div className="rounded-full bg-indigo-600 p-2">
                  <Bot size={19} className="text-white" />
                </div>

                <div className="flex items-center gap-2 rounded-xl bg-slate-100 p-4 text-sm text-slate-600">
                  <Loader2 size={18} className="animate-spin" />
                  GapFinder AI is thinking...
                </div>
              </div>
            )}

            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                <AlertCircle size={18} className="shrink-0" />
                {error}
              </div>
            )}

          </div>

          <form
            onSubmit={handleAsk}
            className="border-t border-slate-200 bg-white p-4"
          >
            <div className="flex items-center gap-3 rounded-xl border border-slate-300 p-2 focus-within:border-indigo-500">

              <input
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ask something about your study material..."
                className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none"
                disabled={loading}
              />

              <button
                type="submit"
                disabled={loading || !question.trim()}
                className="rounded-lg bg-indigo-600 p-3 text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Send size={19} />
              </button>

            </div>

            <p className="mt-2 text-center text-xs text-slate-400">
              Answers are generated using retrieved uploaded study material.
            </p>
          </form>

        </div>
      </div>
    </div>
  );
}


import { useState } from "react";
import axios from "axios";
import { UploadCloud, FileText, CheckCircle, AlertCircle, Loader2 } from "lucide-react";

const API_URL = "http://127.0.0.1:8000";

export default function Upload() {
  const [file, setFile] = useState(null);
  const [docType, setDocType] = useState("notes");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const handleUpload = async (event) => {
    event.preventDefault();

    if (!file) {
      setError("Please select a PDF or TXT file.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("doc_type", docType);

    try {
      const response = await axios.post(
        `${API_URL}/api/upload`,
        formData
      );

      setResult(response.data);
      setFile(null);
      event.target.reset();

    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Upload failed. Please check whether the backend is running."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-10">
      <div className="mx-auto max-w-4xl">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-800">
            Upload Study Material
          </h1>
          <p className="mt-2 text-slate-500">
            Upload your syllabus, textbooks, notes or previous question papers.
            GapFinder AI will analyze your learning material.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">

          <form onSubmit={handleUpload}>

            <div className="mb-6">
              <label className="mb-2 block font-semibold text-slate-700">
                Select Document Type
              </label>

              <select
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-indigo-500"
              >
                <option value="syllabus">Syllabus</option>
                <option value="textbook">Textbook</option>
                <option value="notes">Study Notes</option>
                <option value="question_paper">Previous Question Paper</option>
              </select>
            </div>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 p-10 text-center transition hover:bg-indigo-50">

              <UploadCloud size={48} className="mb-4 text-indigo-600" />

              <span className="text-lg font-semibold text-slate-700">
                Click to select your study document
              </span>

              <span className="mt-2 text-sm text-slate-500">
                Supported formats: PDF and TXT
              </span>

              <input
                type="file"
                accept=".pdf,.txt"
                className="hidden"
                onChange={(e) => {
                  setFile(e.target.files[0] || null);
                  setResult(null);
                  setError("");
                }}
              />
            </label>

            {file && (
              <div className="mt-5 flex items-center gap-3 rounded-xl bg-slate-100 p-4">
                <FileText className="text-indigo-600" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-700">
                    {file.name}
                  </p>
                  <p className="text-sm text-slate-500">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !file}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Processing Document...
                </>
              ) : (
                <>
                  <UploadCloud size={20} />
                  Upload and Analyze
                </>
              )}
            </button>

          </form>

          {error && (
            <div className="mt-6 flex gap-3 rounded-xl bg-red-50 p-4 text-red-700">
              <AlertCircle className="shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {result && (
            <div className="mt-6 rounded-xl border border-green-200 bg-green-50 p-5">

              <div className="mb-3 flex items-center gap-2 text-green-700">
                <CheckCircle size={24} />
                <h2 className="font-bold">
                  Document Uploaded Successfully!
                </h2>
              </div>

              <p className="text-sm text-slate-700">
                <strong>Filename:</strong> {result.filename}
              </p>

              <p className="mt-1 text-sm text-slate-700">
                <strong>Characters extracted:</strong>{" "}
                {result.character_count}
              </p>

              <p className="mt-1 text-sm text-slate-700">
                <strong>Chunks stored:</strong> {result.chunks_stored}
              </p>

              <div className="mt-4 rounded-lg bg-white p-4">
                <h3 className="mb-2 font-semibold text-slate-700">
                  Extracted Text Preview
                </h3>
                <p className="whitespace-pre-wrap text-sm text-slate-600">
                  {result.preview}
                </p>
              </div>

              <p className="mt-4 text-sm font-medium text-green-700">
                Your study material is now indexed and ready for AI analysis.
              </p>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}

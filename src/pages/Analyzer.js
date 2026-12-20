import { useState } from "react";
import { apiUrl } from "../config/api.js";

/** Resume upload and AI analysis page. */
export default function Analyzer({ user }) {
  const [file, setFile] = useState(null);
  const [role, setRole] = useState("");
  const [jd, setJd] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!file || !role.trim() || !jd.trim()) {
      setError("Please enter a role, upload a PDF resume, and paste a job description.");
      return;
    }

    setLoading(true);
    setResult(null);
    setError("");

    const formData = new FormData();
    formData.append("resume", file);
    formData.append("role", role.trim());
    formData.append("jobDescription", jd.trim());
    if (user?.id) formData.append("userId", user.id);

    try {
      const res = await fetch(apiUrl("/api/analyze"), {
        method: "POST",
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        setResult(data);
      } else {
        setError(data.message || "Analysis failed");
      }
    } catch {
      setError("Server connection error. Check backend server and try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-10 bg-yellow-50 flex-1 flex flex-col items-center">
      <h2 className="text-4xl font-bold mb-6 text-yellow-600">Resume Analyzer</h2>

      <div className="bg-white p-8 rounded-2xl shadow-lg max-w-xl w-full border-t-4 border-yellow-500">
        <label className="block mb-2 font-semibold">Role / Job Title</label>
        <input
          type="text"
          placeholder="e.g. QA Automation Intern"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="mb-4 w-full border p-3 rounded-lg bg-yellow-50"
        />

        <label className="block mb-2 font-semibold">Upload Resume (PDF)</label>
        <input
          type="file"
          accept=".pdf,application/pdf"
          onChange={(e) => setFile(e.target.files[0] || null)}
          className="mb-4 w-full border p-3 rounded-lg bg-yellow-50"
        />

        <label className="block mb-2 font-semibold">Job Description</label>
        <textarea
          placeholder="Paste Job Description here..."
          value={jd}
          onChange={(e) => setJd(e.target.value)}
          className="w-full border p-3 mb-4 rounded-lg h-36 focus:ring-2 focus:ring-yellow-400 outline-none"
        />

        {error && <p className="mb-4 text-red-600 font-medium">{error}</p>}

        <button
          onClick={handleAnalyze}
          disabled={loading}
          className={`w-full py-3 rounded-lg font-bold text-white transition-all ${
            loading ? "bg-gray-400" : "bg-yellow-500 hover:bg-yellow-600 shadow-md"
          }`}
        >
          {loading ? "AI is Analyzing..." : "Analyze Now 🚀"}
        </button>
      </div>

      {result && (
        <div className="mt-10 p-8 bg-white rounded-xl shadow-xl max-w-2xl w-full border-l-8 border-yellow-500">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-yellow-600">Analysis Result</h3>
            <div className="text-right">
              <p className="text-xl font-bold text-green-600">ATS: {result.score || 0}%</p>
              <p className="text-xl font-bold text-blue-600">Job Match: {result.jobMatchScore || 0}%</p>
            </div>
          </div>

          <div className="space-y-4">
            <p>
              <strong>Summary:</strong> {result.summary}
            </p>

            <div>
              <strong className="text-red-500">Missing Skills:</strong>
              <ul className="list-disc ml-6 mt-1 text-gray-700">
                {result.missingSkills?.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>

            <div>
              <strong className="text-blue-500">Gemini Suggestions:</strong>
              <ul className="list-disc ml-6 mt-1 text-gray-700">
                {(result.suggestions || result.recommendations || []).map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            <div>
              <strong className="text-purple-600">Interview Questions:</strong>
              <ul className="list-disc ml-6 mt-1 text-gray-700">
                {result.interviewQuestions?.map((q, i) => (
                  <li key={i}>{q}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

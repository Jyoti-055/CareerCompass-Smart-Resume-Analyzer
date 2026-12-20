import { useEffect, useState } from "react";
import { apiUrl } from "../config/api.js";

/** User dashboard displaying summary metrics and previous resume analyses. */
export default function Dashboard({ user, onLogout }) {
  const [analyses, setAnalyses] = useState([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalyses = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }

      try {
        const res = await fetch(apiUrl(`/api/user/${user.id}`));
        const data = await res.json();
        if (res.ok && data.success) {
          setAnalyses((data.analyses || []).slice().reverse());
        } else {
          setError(data.message || "Could not load analysis history.");
        }
      } catch {
        setError("Failed to load dashboard data.");
      } finally {
        setLoading(false);
      }
    };

    fetchAnalyses();
  }, [user?.id]);

  const handleDeleteAnalysis = async (analysisId) => {
    if (!user?.id || !analysisId) return;
    const ok = window.confirm("Delete this analysis?");
    if (!ok) return;

    try {
      const res = await fetch(apiUrl(`/api/user/${user.id}/analysis/${analysisId}`), {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAnalyses((data.analyses || []).slice().reverse());
        if (selectedAnalysis?._id === analysisId) {
          setSelectedAnalysis(null);
        }
      } else {
        setError(data.message || "Could not delete analysis.");
      }
    } catch {
      setError("Failed to delete analysis.");
    }
  };

  const avgScore = analyses.length
    ? Math.round(analyses.reduce((sum, a) => sum + (a.score || 0), 0) / analyses.length)
    : 0;

  return (
    <div className="p-10 bg-yellow-50 flex-1 text-gray-800">
      <div className="flex justify-between items-center mb-8">
        <h2 className="text-4xl font-bold text-yellow-600">Dashboard</h2>
        <button onClick={onLogout} className="bg-red-500 text-white px-4 py-2 rounded">
          Logout
        </button>
      </div>

      <p className="mb-4 text-lg">Welcome, {user?.username} 👋</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 shadow-lg rounded-xl text-center">
          <p className="text-3xl font-bold text-yellow-600">{analyses.length}</p>
          <p>Resumes Analyzed</p>
        </div>
        <div className="bg-white p-8 shadow-lg rounded-xl text-center">
          <p className="text-3xl font-bold text-green-600">{avgScore}%</p>
          <p>Average ATS Score</p>
        </div>
        <div className="bg-white p-8 shadow-lg rounded-xl text-center">
          <p className="text-3xl font-bold text-blue-600">{analyses[0]?.score || 0}%</p>
          <p>Latest ATS Score</p>
        </div>
      </div>

      <div className="mt-8 bg-white p-6 shadow-lg rounded-xl">
        <h3 className="text-2xl font-bold text-yellow-600 mb-4">Previous Analyses</h3>
        {loading && <p>Loading analysis history...</p>}
        {error && <p className="text-red-600">{error}</p>}
        {!loading && !error && analyses.length === 0 && (
          <p>No analyses found yet. Run your first resume analysis.</p>
        )}
        {!loading && !error && analyses.length > 0 && (
          <div className="space-y-4">
            {analyses.map((item, index) => (
              <div
                key={item._id || index}
                className="border rounded-lg p-4 bg-yellow-50 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setSelectedAnalysis(item)}
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-lg font-bold text-gray-900">{item.role || "General Role"}</p>
                    <p className="text-sm text-gray-700 font-medium">{item.resumeName || "resume.pdf"}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ""}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteAnalysis(item._id);
                    }}
                    className="bg-red-500 hover:bg-red-600 text-white text-xs font-semibold px-3 py-2 rounded"
                  >
                    Delete
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <div className="bg-white rounded-md p-3 text-center">
                    <p className="text-xs text-gray-500">ATS</p>
                    <p className="text-lg font-bold text-green-600">{item.score || 0}%</p>
                  </div>
                  <div className="bg-white rounded-md p-3 text-center">
                    <p className="text-xs text-gray-500">Match</p>
                    <p className="text-lg font-bold text-blue-600">{item.matchScore || 0}%</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedAnalysis && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4 z-50">
          <div className="bg-white w-full max-w-3xl rounded-xl shadow-2xl p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-2xl font-bold text-yellow-600">
                  {selectedAnalysis.role || "Analysis Details"}
                </h3>
                <p className="text-sm text-gray-600">{selectedAnalysis.resumeName || "resume.pdf"}</p>
                <p className="text-xs text-gray-500">
                  {selectedAnalysis.createdAt ? new Date(selectedAnalysis.createdAt).toLocaleString() : ""}
                </p>
              </div>
              <button
                onClick={() => setSelectedAnalysis(null)}
                className="px-3 py-2 rounded bg-gray-200 hover:bg-gray-300 text-sm font-semibold"
              >
                Close
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-5">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-xs text-gray-500">ATS Score</p>
                <p className="text-2xl font-bold text-green-700">{selectedAnalysis.score || 0}%</p>
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-xs text-gray-500">Job Match</p>
                <p className="text-2xl font-bold text-blue-700">{selectedAnalysis.matchScore || 0}%</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="font-semibold text-gray-900">Summary</p>
                <p className="text-gray-700">{selectedAnalysis.summary || "No summary available."}</p>
              </div>

              <div>
                <p className="font-semibold text-gray-900">Missing Skills</p>
                <ul className="list-disc ml-6 text-gray-700">
                  {(selectedAnalysis.missingSkills || []).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-semibold text-gray-900">Gemini Suggestions</p>
                <ul className="list-disc ml-6 text-gray-700">
                  {(selectedAnalysis.suggestions || []).map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-semibold text-gray-900">Interview Questions</p>
                <ul className="list-disc ml-6 text-gray-700">
                  {(selectedAnalysis.interviewQuestions || []).map((q, i) => (
                    <li key={i}>{q}</li>
                  ))}
                </ul>
              </div>

              <div>
                <p className="font-semibold text-gray-900">Job Description</p>
                <p className="text-gray-700 whitespace-pre-wrap">
                  {selectedAnalysis.jobDescription || "No job description saved."}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { Link } from "react-router-dom";

/** Landing page introducing CareerCompass features. */
export default function Home() {
  return (
    <div className="text-center mt-24 mb-16">
      <h1 className="text-6xl font-extrabold text-yellow-600 drop-shadow-lg">
        CareerCompass: Smart Resume Analyzer
      </h1>
      <p className="mt-6 text-xl text-gray-800">
        Crack placement prep with a sharper resume strategy. 🚀
      </p>
      <Link
        to="/analyzer"
        className="mt-8 inline-block px-8 py-3 bg-gradient-to-r from-yellow-500 to-yellow-400 text-black font-bold rounded-full shadow-lg hover:scale-105 transition-transform duration-300"
      >
        Start Analyzing
      </Link>

      <div className="mt-16 grid md:grid-cols-3 gap-8 px-4">
        <div className="bg-white p-8 rounded-xl shadow-lg hover:scale-105 transition-transform">
          <h3 className="text-2xl font-bold mb-2 text-yellow-600">Quick Analysis</h3>
          <p className="text-gray-700">Analyze resumes instantly and get detailed reports.</p>
        </div>
        <div className="bg-white p-8 rounded-xl shadow-lg hover:scale-105 transition-transform">
          <h3 className="text-2xl font-bold mb-2 text-yellow-600">ATS Score</h3>
          <p className="text-gray-700">Ensure your resume passes applicant tracking systems.</p>
        </div>
        <div className="bg-white p-8 rounded-xl shadow-lg hover:scale-105 transition-transform">
          <h3 className="text-2xl font-bold mb-2 text-yellow-600">Job Insights</h3>
          <p className="text-gray-700">Get suggestions for skills, keywords, and improvements.</p>
        </div>
      </div>
    </div>
  );
}

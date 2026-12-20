import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import fileUpload from "express-fileupload";
import { PDFParse } from "pdf-parse";
import { GoogleGenerativeAI } from "@google/generative-ai";
import authRoutes from "./routes/auth.js";
import User from "./models/User.js";

dotenv.config();

const app = express();

function buildCorsOptions() {
  const rawOrigins = process.env.CORS_ORIGIN?.trim();
  if (!rawOrigins || rawOrigins === "*") {
    return { origin: "*" };
  }
  const allowed = rawOrigins.split(",").map((origin) => origin.trim()).filter(Boolean);
  return {
    origin(origin, callback) {
      if (!origin || allowed.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
  };
}

async function getAvailableGenerateModels(apiKey) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
  const resp = await fetch(url);
  if (!resp.ok) throw new Error(`ListModels failed: ${resp.status} ${resp.statusText}`);

  const data = await resp.json();
  const models = Array.isArray(data.models) ? data.models : [];
  return models
    .filter((m) => (m.supportedGenerationMethods || []).includes("generateContent"))
    .map((m) => m.name?.replace("models/", ""))
    .filter(Boolean);
}

app.use(cors(buildCorsOptions()));
app.use(express.json());
app.use(
  fileUpload({
    limits: { fileSize: 5 * 1024 * 1024 },
    abortOnLimit: true,
    responseOnLimit: "Resume file exceeds the 5 MB limit.",
  })
);

if (!process.env.MONGO_URI) {
  console.error("Missing MONGO_URI environment variable.");
} else {
  mongoose
    .connect(process.env.MONGO_URI)
    .then(() => console.log("MongoDB connected"))
    .catch((err) => console.error("MongoDB connection error:", err));
}

app.post("/api/analyze", async (req, res) => {
  try {
    if (!req.files || !req.files.resume) {
      return res.status(400).json({ message: "Resume file not found." });
    }

    const { jobDescription, role, userId } = req.body;
    const resumeFile = req.files.resume;
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return res.status(500).json({ message: "Missing GEMINI_API_KEY in backend environment." });
    }

    if (!jobDescription?.trim()) {
      return res.status(400).json({ message: "Job description is required." });
    }

    const parser = new PDFParse({ data: resumeFile.data });
    let parsed;
    try {
      parsed = await parser.getText();
    } finally {
      await parser.destroy();
    }

    const resumeText = (typeof parsed === "string" ? parsed : parsed?.text || "").trim();
    if (!resumeText) {
      return res.status(400).json({ message: "Could not extract text from resume PDF." });
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const preferredModel = process.env.GEMINI_MODEL || "gemini-2.0-flash";
    const staticCandidates = [
      preferredModel,
      "gemini-2.0-flash",
      "gemini-1.5-flash",
      "gemini-1.5-flash-8b",
      "gemini-1.5-pro",
    ];

    let discoveredCandidates = [];
    try {
      discoveredCandidates = await getAvailableGenerateModels(apiKey);
    } catch (listErr) {
      console.warn("ListModels warning:", listErr.message);
    }

    const modelCandidates = [...new Set([...staticCandidates, ...discoveredCandidates])];

    const prompt = `
Analyze the following resume against the job description.
Resume: ${resumeText}
JD: ${jobDescription}

TASK:
1. Calculate ATS score (0-100).
2. Calculate job match score (0-100).
3. Provide a 2-line summary.
4. List missing skills from JD.
5. Give 4 Gemini suggestions to improve resume for this role.
6. Generate 5 interview questions based on resume + JD.

OUTPUT FORMAT:
Return ONLY a JSON object. No markdown, no conversational text.
{
  "score": 85,
  "jobMatchScore": 80,
  "summary": "Example text",
  "missingSkills": ["skill1", "skill2"],
  "suggestions": ["point1", "point2", "point3", "point4"],
  "interviewQuestions": ["q1", "q2", "q3", "q4", "q5"]
}
`;

    let rawText = "";
    let modelUsed = "";
    let lastModelError = null;

    for (const modelName of modelCandidates) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        rawText = result.response.text().trim();
        modelUsed = modelName;
        break;
      } catch (err) {
        lastModelError = err;
      }
    }

    if (!rawText) {
      const discovered = discoveredCandidates.length ? discoveredCandidates.join(", ") : "none discovered";
      const lastErrorMsg = lastModelError?.message || "unknown";
      throw new Error(
        `No Gemini model could generate content. Discovered models: ${discovered}. Last error: ${lastErrorMsg}`
      );
    }

    console.log("Gemini model used:", modelUsed);
    const jsonMatch = rawText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return res.status(500).json({ message: "AI result parsing failed", error: rawText });
    }

    const parsedResult = JSON.parse(jsonMatch[0]);
    const response = {
      score: Number(parsedResult.score || parsedResult.ats_score || parsedResult.atsScore || 0),
      jobMatchScore: Number(parsedResult.jobMatchScore || parsedResult.matchScore || 0),
      summary: parsedResult.summary || "",
      missingSkills: parsedResult.missingSkills || [],
      suggestions: parsedResult.suggestions || parsedResult.recommendations || [],
      interviewQuestions: parsedResult.interviewQuestions || [],
    };

    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
      const user = await User.findById(userId);
      if (user) {
        user.analyses.push({
          role: role || "General Role",
          resumeName: resumeFile.name || "resume.pdf",
          jobDescription,
          score: response.score,
          matchScore: response.jobMatchScore,
          summary: response.summary,
          missingSkills: response.missingSkills,
          suggestions: response.suggestions,
          interviewQuestions: response.interviewQuestions,
        });
        await user.save();
      }
    }

    return res.json(response);
  } catch (error) {
    console.error("DETAILED ERROR:", error);
    return res.status(500).json({ message: "Server error", error: error.message });
  }
});

app.use("/api", authRoutes);

app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    dbReady: mongoose.connection.readyState === 1,
  });
});

app.get("/", (req, res) => {
  res.send("CareerCompass Backend API is running.");
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

import mongoose from "mongoose";

const analysisSchema = new mongoose.Schema({
  role: String,
  resumeName: String,
  jobDescription: String,
  score: Number,
  matchScore: Number,
  summary: String,
  missingSkills: [String],
  suggestions: [String],
  interviewQuestions: [String],
  createdAt: { type: Date, default: Date.now },
});

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  analyses: [analysisSchema],
});

const User = mongoose.model("User", userSchema);
export default User;

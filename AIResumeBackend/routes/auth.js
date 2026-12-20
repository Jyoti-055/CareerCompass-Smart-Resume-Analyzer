import express from "express";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/User.js";

const router = express.Router();

router.post("/register", async (req, res) => {
  try {
    const username = req.body.username?.trim();
    const { password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: "All fields required" });
    }

    const existingUser = await User.findOne({ username });
    if (existingUser) {
      return res.status(409).json({ success: false, message: "Username already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({ username, password: hashedPassword, analyses: [] });
    await newUser.save();

    return res.status(201).json({ success: true, message: "Registered successfully" });
  } catch (err) {
    console.error("REGISTER ERROR:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const username = req.body.username?.trim();
    const { password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ success: false, message: "All fields required" });
    }

    const user = await User.findOne({ username });
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid username or password" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: "Invalid username or password" });
    }

    return res.json({
      success: true,
      user: { id: user._id, username: user.username },
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

router.get("/user/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.json({ success: true, analyses: user.analyses });
  } catch (err) {
    console.error("FETCH USER ERROR:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

router.delete("/user/:id/analysis/:analysisId", async (req, res) => {
  try {
    const { id, analysisId } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: "Invalid user ID" });
    }

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.analyses = user.analyses.filter((analysis) => analysis._id.toString() !== analysisId);
    await user.save();

    return res.json({ success: true, analyses: user.analyses });
  } catch (err) {
    console.error("DELETE ANALYSIS ERROR:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
});

export default router;

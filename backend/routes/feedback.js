const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Feedback = require("../models/Feedback");
const Company = require("../models/Company");

// POST /api/feedback/:companyId – Submit feedback (jobseeker only)
router.post("/:companyId", auth, async (req, res) => {
  try {
    const user = req.user;

    // Only jobseekers can leave feedback
    const User = require("../models/User");
    const userData = await User.findById(user.id);
    if (!userData || userData.role !== "jobseeker") {
      return res
        .status(403)
        .json({ msg: "Only job seekers can leave feedback" });
    }

    const { rating, title, comment } = req.body;

    if (!rating || !title || !comment) {
      return res
        .status(400)
        .json({ msg: "Rating, title, and comment are required" });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({ msg: "Rating must be between 1 and 5" });
    }

    // Check company exists
    const company = await Company.findById(req.params.companyId);
    if (!company) {
      return res.status(404).json({ msg: "Company not found" });
    }

    // Check if user already left feedback for this company
    const existing = await Feedback.findOne({
      user: user.id,
      company: req.params.companyId,
    });

    if (existing) {
      return res
        .status(400)
        .json({ msg: "You have already submitted feedback for this company" });
    }

    const feedback = await Feedback.create({
      user: user.id,
      company: req.params.companyId,
      rating,
      title,
      comment,
    });

    const populated = await feedback.populate("user", "name");
    res.status(201).json(populated);
  } catch (err) {
    console.error(err);
    if (err.code === 11000) {
      return res
        .status(400)
        .json({ msg: "You have already submitted feedback for this company" });
    }
    res.status(500).json({ msg: "Server error" });
  }
});

// GET /api/feedback/company/:companyId – Get all feedback for a company (public)
router.get("/company/:companyId", async (req, res) => {
  try {
    const feedbacks = await Feedback.find({ company: req.params.companyId })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    res.json(feedbacks);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// GET /api/feedback/my-company – Employer views feedback for their company
router.get("/my-company", auth, async (req, res) => {
  try {
    const company = await Company.findOne({ owner: req.user.id });
    if (!company) {
      return res.status(404).json({ msg: "Company not found" });
    }

    const feedbacks = await Feedback.find({ company: company._id })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.json({ company: company.name, feedbacks });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// DELETE /api/feedback/:feedbackId – Delete own feedback (jobseeker) or employer can delete from their company
router.delete("/:feedbackId", auth, async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.feedbackId);
    if (!feedback) {
      return res.status(404).json({ msg: "Feedback not found" });
    }

    // Allow the feedback author to delete
    if (feedback.user.toString() === req.user.id) {
      await feedback.deleteOne();
      return res.json({ msg: "Feedback deleted" });
    }

    res.status(403).json({ msg: "Not authorized" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// GET /api/feedback/check/:companyId – Check if current user already left feedback
router.get("/check/:companyId", auth, async (req, res) => {
  try {
    const existing = await Feedback.findOne({
      user: req.user.id,
      company: req.params.companyId,
    });
    res.json({ hasFeedback: !!existing });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

module.exports = router;

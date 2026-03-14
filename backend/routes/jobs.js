const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Job = require("../models/Job");
const Application = require("../models/Application");
const User = require("../models/User");
const Company = require("../models/Company");
const sendEmail = require("../utils/emailService");
const {
  notifyAdmin,
  createNotification,
} = require("../utils/notificationService");

// get unique categories
router.get("/categories", async (req, res) => {
  try {
    const categories = await Job.distinct("category", { status: "approved" });
    res.json(categories);
  } catch (err) {
    res.status(500).json({ msg: "Server error" });
  }
});

// create job (employer)
router.post("/", auth, async (req, res) => {
  try {
    const userId = req.user.id;

    // ================= CHECK EMPLOYER =================
    const employer = await User.findById(userId);

    if (!employer || employer.role !== "employer") {
      return res.status(403).json({
        msg: "Only employers can post jobs",
      });
    }

    // ================= CHECK COMPANY APPROVAL =================
    const company = await Company.findOne({ owner: userId });

    if (!company) {
      return res.status(403).json({
        msg: "Please create your company profile before posting jobs",
      });
    }

    if (company.status !== "approved") {
      return res.status(403).json({
        msg: "Your company must be approved by the admin before you can post jobs",
      });
    }

    // ================= GET DATA FROM FRONTEND =================
    const {
      title,
      category,
      location,
      type,
      vacancy,
      salary,
      salaryType,
      experience,
      skills,
      description,
      startDate,
      endDate,
    } = req.body;

    // ================= BASIC VALIDATION =================
    if (
      !title ||
      !category ||
      !location ||
      !type ||
      !vacancy ||
      !salary ||
      !salaryType ||
      !experience ||
      !description ||
      !startDate ||
      !endDate
    ) {
      return res.status(400).json({
        msg: "Please fill all required fields",
      });
    }

    // ================= DATE VALIDATION =================
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start < today) {
      return res.status(400).json({
        msg: "Start date cannot be in the past",
      });
    }

    if (end < start) {
      return res.status(400).json({
        msg: "End date must be after start date",
      });
    }

    // ================= CREATE JOB =================
    const job = new Job({
      title,
      category,
      location,
      type,
      vacancy: Number(vacancy),
      salary: Number(salary),
      salaryType,
      experience,
      skills: Array.isArray(skills) ? skills : [],
      description,
      startDate: start,
      endDate: end,
      employer: userId,
      status: "pending",
    });

    await job.save();

    // Notify admin
    await notifyAdmin(
      "JOB_POSTED",
      `New job posting request: ${job.title} by ${employer.name}`,
      userId,
      `/admin?tab=jobs`,
    );

    // ================= RESPONSE =================
    res.status(201).json({
      msg: "Job posted successfully",
      job,
    });
  } catch (err) {
    console.error("POST JOB ERROR:", err);
    res.status(500).json({
      msg: "Server error",
    });
  }
});

// search jobs with pagination
router.get("/", async (req, res) => {
  try {
    const { q, location, category, page, limit } = req.query;

    const pageNum = parseInt(page) || 1;
    const perPage = Math.min(parseInt(limit) || 10, 50);

    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    // Get blocked employers
    const blockedEmployers = await User.find({
      role: "employer",
      isBlocked: true,
    }).select("_id");
    const blockedIds = blockedEmployers.map((emp) => emp._id);

    // Only show jobs where endDate is equal to or greater than TODAY
    const filter = {
      status: "approved",
      endDate: { $gte: new Date() },
      employer: { $nin: blockedIds },
    };

    if (q)
      filter.$or = [
        { title: new RegExp(q, "i") },
        { description: new RegExp(q, "i") },
      ];

    if (location) filter.location = new RegExp(location, "i");
    if (category) filter.category = category;

    const total = await Job.countDocuments(filter);
    const jobs = await Job.find(filter)
      .populate("employer", "name email")
      .skip((pageNum - 1) * perPage)
      .limit(perPage)
      .sort({ createdAt: -1 });

    res.json({ jobs, meta: { total, page: pageNum, perPage } });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// ⭐⭐⭐ NEW: get single job details ⭐⭐⭐
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate(
      "employer",
      "name email isBlocked",
    );

    if (!job || (job.employer && job.employer.isBlocked)) {
      return res
        .status(404)
        .json({ msg: "Job not found or employer has been restricted" });
    }

    res.json(job);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// apply to job (jobseeker)
// apply to job (jobseeker)
router.post("/:id/apply", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const applicant = await User.findById(userId);

    if (!applicant || applicant.role !== "jobseeker")
      return res.status(403).json({ msg: "Only jobseekers can apply" });

    const jobId = req.params.id;

    const existing = await Application.findOne({
      job: jobId,
      applicant: userId,
    });
    if (existing) return res.status(400).json({ msg: "Already applied" });

    const job = await Job.findById(jobId).populate(
      "employer",
      "name email isBlocked",
    );
    if (!job || (job.employer && job.employer.isBlocked)) {
      return res
        .status(404)
        .json({ msg: "Job not found or employer has been restricted" });
    }

    // Expiry check
    if (new Date() > new Date(job.endDate)) {
      return res.status(400).json({
        msg: "This job has expired and is no longer accepting applications.",
      });
    }

    const Resume = require("../models/Resume");
    const resume = await Resume.findOne({ user: userId });
    let finalResumePath = null;
    if (resume) {
      if (resume.uploadedResumePath)
        finalResumePath = resume.uploadedResumePath;
      else if (resume.generatedResumePath)
        finalResumePath = resume.generatedResumePath;
    }

    if (!finalResumePath) {
      return res
        .status(400)
        .json({ msg: "Please upload or build a resume before applying" });
    }

    const application = new Application({
      job: jobId,
      applicant: userId,
      coverLetter: req.body.coverLetter,
      resumePath: finalResumePath,
      mobile: req.body.mobile,
    });

    await application.save();

    // Notify employer in-app
    await createNotification(
      job.employer._id,
      "JOB_APPLIED",
      `${applicant.name} has applied for ${job.title}`,
      userId,
      `/applicant`,
    );

    // Send email to employer
    try {
      await sendEmail({
        email: job.employer.email,
        subject: `New Application for ${job.title}`,
        message: `Hello ${job.employer.name},\n\n${applicant.name} has applied for the position of ${job.title}.\n\nYou can view their profile and resume in your dashboard.\n\nBest regards,\nJob Finder Team`,
      });
    } catch (emailErr) {
      console.error("Email sending failed:", emailErr);
    }

    res.json({ msg: "Applied successfully!", application });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// get applications for a job (employer)
router.get("/:id/applications", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const job = await Job.findById(req.params.id);

    if (!job) return res.status(404).json({ msg: "Job not found" });
    if (job.employer.toString() !== userId)
      return res.status(403).json({ msg: "Not authorized" });

    const apps = await Application.find({ job: job.id })
      .populate("applicant", "name email resumeUrl")
      .sort({ createdAt: -1 });

    res.json(apps);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

router.get("/:jobId/check-applied", auth, async (req, res) => {
  try {
    const application = await Application.findOne({
      job: req.params.jobId,
      applicant: req.user.id,
    });

    res.json({
      applied: !!application,
      status: application ? application.status : null,
      applicationId: application ? application._id : null,
    });
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// Update a job (employer only)
router.put("/:id", auth, async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) return res.status(404).json({ msg: "Job not found" });

    // Check ownership
    if (job.employer.toString() !== req.user.id) {
      return res.status(401).json({ msg: "User not authorized" });
    }

    job = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true },
    );

    res.json(job);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Delete a job (employer only)
router.delete("/:id", auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) return res.status(404).json({ msg: "Job not found" });

    // Check ownership
    if (job.employer.toString() !== req.user.id) {
      return res.status(401).json({ msg: "User not authorized" });
    }

    await Job.findByIdAndDelete(req.params.id);
    // Also delete applications for this job
    await Application.deleteMany({ job: req.params.id });

    res.json({ msg: "Job removed" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// get jobs by employer ID (for public company profile)
router.get("/employer/:employerId", async (req, res) => {
  try {
    const jobs = await Job.find({
      employer: req.params.employerId,
      status: "approved",
      endDate: { $gte: new Date() },
    }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;

const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Job = require("../models/Job");
const User = require("../models/User");
const Application = require("../models/Application");
const Company = require("../models/Company");
const AuditLog = require("../models/AuditLog");
const Contact = require("../models/Contact");
const sendEmail = require("../utils/emailService");
const { createNotification } = require("../utils/notificationService");

async function isAdmin(req, res, next) {
  const user = await User.findById(req.user.id);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ msg: "Admin only" });
  }
  next();
}

router.get("/stats", auth, isAdmin, async (req, res) => {
  try {
    const totalJobs = await Job.countDocuments();
    const pendingJobs = await Job.countDocuments({ status: "pending" });
    const totalUsers = await User.countDocuments();
    const totalContacts = await Contact.countDocuments({ status: "pending" });
    const totalApplications = await Application.countDocuments();

    // Stats for the "Vacancy Stats" chart (last 7 days/weeks)
    // For simplicity, let's get the count of jobs created in the last 7 days as a starting point
    // or group by day for the last 7 days.
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const vacancyStats = await Job.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      totalJobs,
      pendingJobs,
      totalUsers,
      totalContacts,
      totalApplications,
      vacancyStats,
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

/* ================= JOBS ================= */

// ✓ All jobs (approved, pending, rejected)
router.get("/jobs", auth, isAdmin, async (req, res) => {
  const jobs = await Job.find()
    .populate("employer", "name email")
    .sort({ createdAt: -1 });
  res.json(jobs);
});

// ✓ Pending jobs list
router.get("/jobs/pending", auth, isAdmin, async (req, res) => {
  const pending = await Job.find({ status: "pending" }).populate(
    "employer",
    "name email",
  );
  res.json(pending);
});

// ✓ Approve/Disapprove job
router.post("/jobs/:id/:action", auth, isAdmin, async (req, res) => {
  const job = await Job.findById(req.params.id);
  if (!job) return res.status(404).json({ msg: "Not found" });

  const action = req.params.action === "approve" ? "approved" : "disapproved";
  job.status = action;
  await job.save();

  // Notify employer
  const type = action === "approved" ? "JOB_APPROVED" : "JOB_REJECTED";
  const message =
    action === "approved"
      ? `Your job posting "${job.title}" has been approved!`
      : `Your job posting "${job.title}" has been rejected.`;

  await createNotification(
    job.employer,
    type,
    message,
    req.user.id,
    "/jobs/" + job._id,
  );

  // Audit Log
  await AuditLog.create({
    action: type,
    details: `${action.toUpperCase()} job: "${job.title}" by ${job.employer}`,
    admin: req.user.id,
    targetId: job._id,
  });

  // ⭐⭐⭐ SMART ALERTS: Notify matching Jobseekers ⭐⭐⭐
  if (action === "approved" && job.skills && job.skills.length > 0) {
    try {
      // Find jobseekers whose skills overlap with job skills
      // We'll use $in operator for skills array intersection
      const matchingJobseekers = await User.find({
        role: "jobseeker",
        isBlocked: { $ne: true },
        skills: { $in: job.skills },
      });

      for (const js of matchingJobseekers) {
        await createNotification(
          js._id,
          "SMART_MATCH",
          `A new job matching your skills was posted: ${job.title}`,
          job.employer,
          "/jobs/" + job._id,
        );
      }
    } catch (smartErr) {
      console.error("Smart alert error:", smartErr);
    }
  }

  res.json(job);
});

/* ================= COMPANIES ================= */

// ✓ All companies
router.get("/companies", auth, isAdmin, async (req, res) => {
  const companies = await Company.find().populate("owner", "name email");
  res.json(companies);
});

// ✓ Approve/Disapprove company
router.post("/companies/:id/:action", auth, isAdmin, async (req, res) => {
  const company = await Company.findById(req.params.id);
  if (!company) return res.status(404).json({ msg: "Company not found" });

  const action = req.params.action === "approve" ? "approved" : "disapproved";
  company.status = action;
  await company.save();

  // Notify employer
  const type =
    action === "approved" ? "COMPANY_APPROVED" : "COMPANY_DISAPPROVED";
  const message =
    action === "approved"
      ? `Your company "${company.name}" has been approved!`
      : `Your company verification for "${company.name}" was not approved.`;

  await createNotification(
    company.owner,
    type,
    message,
    req.user.id,
    "/company-profile",
  );

  // Audit Log
  await AuditLog.create({
    action: type,
    details: `${action.toUpperCase()} company: "${company.name}"`,
    admin: req.user.id,
    targetId: company._id,
  });

  res.json(company);
});

// ✓ Reports: Applications per job
router.get("/reports/applications-stats", auth, isAdmin, async (req, res) => {
  try {
    const stats = await Application.aggregate([
      {
        $group: {
          _id: "$job",
          count: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "jobs",
          localField: "_id",
          foreignField: "_id",
          as: "jobInfo",
        },
      },
      { $unwind: "$jobInfo" },
      {
        $project: {
          jobTitle: "$jobInfo.title",
          count: 1,
        },
      },
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// ✓ Reports: Company wise stats
router.get("/reports/company-stats", auth, isAdmin, async (req, res) => {
  try {
    const stats = await Job.aggregate([
      {
        $group: {
          _id: "$employer",
          jobCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "employerInfo",
        },
      },
      { $unwind: "$employerInfo" },
      {
        $lookup: {
          from: "companies",
          localField: "_id",
          foreignField: "owner",
          as: "companyInfo",
        },
      },
      { $unwind: { path: "$companyInfo", preserveNullAndEmptyArrays: true } },
      {
        $project: {
          companyName: { $ifNull: ["$companyInfo.name", "$employerInfo.name"] },
          jobCount: 1,
          email: "$employerInfo.email",
        },
      },
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// ✓ Reports: Jobseeker wise stats
router.get("/reports/jobseeker-stats", auth, isAdmin, async (req, res) => {
  try {
    const stats = await Application.aggregate([
      {
        $group: {
          _id: "$applicant",
          appCount: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "applicantInfo",
        },
      },
      { $unwind: "$applicantInfo" },
      {
        $project: {
          name: "$applicantInfo.name",
          email: "$applicantInfo.email",
          appCount: 1,
        },
      },
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// ✓ All Users
router.get("/users", auth, isAdmin, async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
});

// List all users who uploaded a resume
router.get("/resumes", auth, isAdmin, async (req, res) => {
  const resumes = await User.find(
    { resumeUrl: { $exists: true, $ne: null } }, // only jobseekers with resumes
  ).select("name email resumeUrl role");

  res.json(resumes);
});

router.get("/applications", async (req, res) => {
  try {
    const apps = await Application.find()
      .populate("applicant", "name email")
      .populate("job", "title category");

    res.json(apps);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Block/Unblock User
router.post("/users/:id/block", auth, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ msg: "User not found" });

    user.isBlocked = !user.isBlocked;
    user.blockReason = user.isBlocked ? "admin" : null;
    await user.save();
    res.json({
      msg: `User ${user.isBlocked ? "blocked" : "unblocked"} successfully`,
      user,
    });

    // Audit Log
    await AuditLog.create({
      action: user.isBlocked ? "USER_BLOCKED" : "USER_UNBLOCKED",
      details: `${user.isBlocked ? "Blocked" : "Unblocked"} user: ${user.email} (${user.role})`,
      admin: req.user.id,
      targetId: user._id,
    });
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// Delete User
router.delete("/users/:id", auth, isAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ msg: "User not found" });

    await User.findByIdAndDelete(req.params.id);
    // Cleanup: delete jobs and applications? Maybe just mark them as inactive or let them be.
    // Let's at least delete jobs posted by this employer
    if (user.role === "employer") {
      await Job.deleteMany({ employer: user._id });
    }
    await Application.deleteMany({ applicant: user._id });

    res.json({ msg: "User deleted successfully" });
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// Get Audit Logs
router.get("/audit-logs", auth, isAdmin, async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate("admin", "name email")
      .sort({ createdAt: -1 })
      .limit(100);
    res.json(logs);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// GET /api/admin/interviews
// @desc    Get all scheduled interviews
// @access  Admin only
router.get("/interviews", auth, isAdmin, async (req, res) => {
  try {
    const Interview = require("../models/Interview");
    const interviews = await Interview.find()
      .populate("job", "title")
      .populate("employer", "name email")
      .populate("jobseeker", "name email")
      .sort({ date: -1 });

    res.json(interviews);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Reply to contact message
router.post("/contacts/:id/reply", auth, isAdmin, async (req, res) => {
  try {
    const { replyMessage } = req.body;
    if (!replyMessage)
      return res.status(400).json({ msg: "Reply message is required" });

    const contact = await Contact.findById(req.params.id);
    if (!contact) return res.status(404).json({ msg: "Message not found" });

    contact.replyMessage = replyMessage;
    contact.repliedAt = new Date();
    contact.status = "replied";
    await contact.save();

    // Send email to the person who contacted
    try {
      await sendEmail({
        email: contact.email,
        subject: `Re: ${contact.subject} - Job Finder`,
        message: `Hello ${contact.name},\n\nOur admin has replied to your message:\n\n"${replyMessage}"\n\nBest regards,\nJob Finder Team`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #4F46E5;">Response to your inquiry</h2>
            <p>Hello <strong>${contact.name}</strong>,</p>
            <p>Thank you for reaching out. Here is the response to your message about "${contact.subject}":</p>
            <div style="background-color: #f9fafb; padding: 15px; border-radius: 8px; border-left: 4px solid #4F46E5; margin: 20px 0;">
              ${replyMessage}
            </div>
            <p>If you have further questions, feel free to reply to this email or visit our portal.</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="font-size: 12px; color: #999;">Best regards,<br>The Job Finder Team</p>
          </div>
        `,
      });
    } catch (emailErr) {
      console.error("Reply email failed:", emailErr);
    }

    // If the sender is a registered user, notify them in-app
    const user = await User.findOne({ email: contact.email });
    if (user) {
      await createNotification(
        user._id,
        "CONTACT_REPLY",
        `Admin has replied to your message: "${contact.subject}"`,
        req.user.id,
        "/profile", // Or some inbox page if it exists
      );
    }

    res.json({ msg: "Reply sent successfully", contact });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;

const express = require("express");
const router = express.Router();
const Application = require("../models/Application");
const sendEmail = require("../utils/emailService");
const { createNotification } = require("../utils/notificationService");
const auth = require("../middleware/auth");
const User = require("../models/User");

async function isAdmin(req, res, next) {
  const user = await User.findById(req.user.id);
  if (!user || user.role !== "admin") {
    return res.status(403).json({ msg: "Admin only" });
  }
  next();
}

// ⭐ Get ALL applications (Admin)
router.get("/", auth, isAdmin, async (req, res) => {
  try {
    const apps = await Application.find()
      .populate("job", "title employer location")
      .populate("applicant", "name email");
    res.json(apps);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// ⭐ Get applications for one employer
router.get("/employer/:employerId", auth, async (req, res) => {
  try {
    const apps = await Application.find()
      .populate({
        path: "job",
        match: { employer: req.params.employerId },
        select: "title location salary type",
      })
      .populate("applicant", "name email resumeUrl")
      .sort({ createdAt: -1 });

    res.json(apps.filter((a) => a.job !== null));
  } catch (err) {
    res.status(500).send("Server error");
  }
});

// ⭐ Get applications for one user
router.get("/user/:userId", auth, async (req, res) => {
  try {
    const apps = await Application.find({
      applicant: req.params.userId,
    }).populate({
      path: "job",
      select: "title employer location salary type",
      populate: {
        path: "employer",
        select: "name email mobile",
      },
    });

    res.json(apps);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Update application status
router.post("/:id/status", auth, async (req, res) => {
  try {
    const { status } = req.body;
    const application = await Application.findById(req.params.id).populate(
      "job",
    );

    if (!application) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Check if the user is the employer of this job
    if (application.job.employer.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this application" });
    }

    const validStatuses = [
      "pending",
      "reviewing",
      "accepted",
      "rejected",
      "shortlisted",
      "hired",
    ];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    application.status = status;
    await application.save();

    const updated = await Application.findById(req.params.id)
      .populate("applicant", "name email")
      .populate({
        path: "job",
        select: "title employer",
        populate: { path: "employer", select: "name email" },
      });

    if (!updated) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Notify jobseeker in-app
    await createNotification(
      updated.applicant._id,
      "APPLICATION_STATUS_CHANGED",
      `Your application for "${updated.job.title}" is now "${status}"`,
      null, // Sender could be employer ID if we have it in req.user
      "/jobs/" + updated.job._id,
    );

    // Send email if hired
    if (status === "hired") {
      try {
        const employerInfo = updated.job.employer;
        await sendEmail({
          email: updated.applicant.email,
          fromName: `${employerInfo.name} (${employerInfo.email}) via Job Finder`,
          replyTo: employerInfo.email,
          subject: `Congratulations! You have been hired for ${updated.job.title}`,
          message: `Hello ${updated.applicant.name},\n\nWe are pleased to inform you that you have been hired for the position of ${updated.job.title}.\n\nThe employer will contact you soon for the next steps.\n\nBest regards,\n${employerInfo.name} Team`,
        });
      } catch (emailErr) {
        console.error("Hiring email failed:", emailErr);
      }
    }

    res.json({
      message: "Status updated successfully",
      application: updated,
    });
  } catch (err) {
    console.error("Status Update Error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

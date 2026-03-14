const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const Interview = require("../models/Interview");
const Application = require("../models/Application");
const User = require("../models/User");
const Job = require("../models/Job");
const sendEmail = require("../utils/emailService");
const { createNotification } = require("../utils/notificationService");

// @route   POST /api/interviews
// @desc    Schedule an interview
// @access  Employer only
router.post("/", auth, async (req, res) => {
  try {
    const {
      applicationId,
      title,
      date,
      time,
      type,
      meetingLink,
      location,
      notes,
      contactPerson,
      contactInfo,
    } = req.body;

    // 1. Validate application
    const application = await Application.findById(applicationId)
      .populate("applicant", "name email")
      .populate({
        path: "job",
        select: "title employer",
        populate: { path: "employer", select: "name email" },
      });

    if (!application) {
      return res.status(404).json({ msg: "Application not found" });
    }

    // 2. Check if the user is the employer for this job
    if (application.job.employer._id.toString() !== req.user.id) {
      return res
        .status(401)
        .json({ msg: "Not authorized to schedule for this job" });
    }

    // 3. Check for existing interview for this application
    const existingInterview = await Interview.findOne({
      application: applicationId,
    });
    if (existingInterview) {
      return res.status(400).json({
        msg: "An interview is already scheduled for this application",
      });
    }

    // 4. Create Interview
    const interview = new Interview({
      job: application.job._id,
      employer: req.user.id,
      jobseeker: application.applicant._id,
      application: applicationId,
      title,
      date,
      time,
      type,
      meetingLink,
      location,
      notes,
      contactPerson,
      contactInfo,
    });

    await interview.save();

    // 5. Update Application Status (Optional, but user requested)
    application.status = "shortlisted"; // Ensure it stays/becomes shortlisted
    await application.save();

    // 6. Send Email Invitation
    const interviewDateStr = new Date(date).toLocaleDateString();
    const emailHtml = getInterviewEmailHtml(
      application.applicant.name,
      application.job.title,
      title,
      date,
      time,
      type,
      meetingLink,
      location,
      contactPerson,
      contactInfo,
      notes,
    );

    try {
      const employerInfo = application.job.employer;
      await sendEmail({
        email: application.applicant.email,
        fromName: `${employerInfo.name} (${employerInfo.email}) via Job Finder`,
        replyTo: employerInfo.email,
        subject: `Interview Invitation: ${title} at ${application.job.title}`,
        html: emailHtml,
      });
    } catch (err) {
      console.error("Email sending failed:", err);
    }

    // 7. Create In-App Notification
    await createNotification(
      application.applicant._id,
      "INTERVIEW_SCHEDULED",
      `You have a new interview scheduled for "${application.job.title}" on ${interviewDateStr}`,
      req.user.id,
      "/user-job",
    );

    // 8. Audit Log
    const AuditLog = require("../models/AuditLog");
    await AuditLog.create({
      action: "INTERVIEW_SCHEDULED",
      details: `Scheduled ${type} interview for "${application.applicant.name}" - Job: "${application.job.title}"`,
      admin: req.user.id, // Current employer scheduling
      targetId: interview._id,
    });

    res.status(201).json(interview);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

function getInterviewEmailHtml(
  applicantName,
  jobTitle,
  title,
  date,
  time,
  type,
  meetingLink,
  location,
  contactPerson,
  contactInfo,
  notes,
  isUpdate = false,
) {
  const interviewDateStr = new Date(date).toLocaleDateString();
  return `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; border-radius: 10px; overflow: hidden;">
        <div style="background-color: #4f46e5; color: white; padding: 20px; text-align: center;">
          <h1 style="margin: 0;">${isUpdate ? "Interview Rescheduled" : "Interview Invitation"}</h1>
        </div>
        <div style="padding: 30px;">
          <p>Hello <strong>${applicantName}</strong>,</p>
          <p>${isUpdate ? "Your interview has been rescheduled" : "We are pleased to invite you for an interview"} for the position of <strong>${jobTitle}</strong>.</p>
          
          <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0 0 10px 0;"><strong>${isUpdate ? "Updated Details:" : "Interview Details:"}</strong></p>
            <p style="margin: 5px 0;">📅 <strong>Date:</strong> ${interviewDateStr}</p>
            <p style="margin: 5px 0;">⏰ <strong>Time:</strong> ${time}</p>
            <p style="margin: 5px 0;">📍 <strong>Type:</strong> ${type.toUpperCase()}</p>
            ${type === "online" ? `<p style="margin: 5px 0;">🌐 <strong>Meeting Link:</strong> <a href="${meetingLink}">${meetingLink}</a></p>` : `<p style="margin: 5px 0;">🏢 <strong>Location:</strong> ${location}</p>`}
          </div>

          <p><strong>Contact Person:</strong> ${contactPerson}</p>
          <p><strong>Contact Info:</strong> ${contactInfo}</p>
          
          ${notes ? `<p><strong>Additional Notes:</strong><br/>${notes}</p>` : ""}

          <p style="margin-top: 30px;">Best regards,<br/>Team ${jobTitle} Hiring</p>
        </div>
      </div>
    `;
}

// @route   GET /api/interviews/application/:applicationId
// @desc    Get interview by application ID
router.get("/application/:applicationId", auth, async (req, res) => {
  try {
    const interview = await Interview.findOne({
      application: req.params.applicationId,
    })
      .populate("job", "title")
      .populate("employer", "name email")
      .populate("jobseeker", "name email");

    if (!interview) {
      return res.status(404).json({ msg: "No interview scheduled" });
    }

    res.json(interview);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// @route   GET /api/interviews/me
// @desc    Get interviews for logged in user (Employer or Jobseeker)
router.get("/me", auth, async (req, res) => {
  try {
    let query = {};
    const user = await User.findById(req.user.id);

    if (user.role === "employer") {
      query.employer = req.user.id;
    } else {
      query.jobseeker = req.user.id;
    }

    const interviews = await Interview.find(query)
      .populate("job", "title location")
      .populate("employer", "name email")
      .populate("jobseeker", "name email")
      .sort({ date: 1 });

    res.json(interviews);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

// @route   PUT /api/interviews/:id
// @desc    Reschedule/Update interview
router.put("/:id", auth, async (req, res) => {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ msg: "Interview not found" });

    if (interview.employer.toString() !== req.user.id) {
      return res.status(401).json({ msg: "Not authorized" });
    }

    const updated = await Interview.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true },
    )
      .populate("job jobseeker")
      .populate("employer", "name email");

    // Notify jobseeker about update
    const interviewDateStr = new Date(updated.date).toLocaleDateString();
    await createNotification(
      updated.jobseeker._id,
      "INTERVIEW_UPDATED",
      `Your interview for "${updated.job.title}" has been updated. New time: ${interviewDateStr} at ${updated.time}`,
      req.user.id,
      "/user-job",
    );

    // Send rescheduling email
    const emailHtml = getInterviewEmailHtml(
      updated.jobseeker.name,
      updated.job.title,
      updated.title,
      updated.date,
      updated.time,
      updated.type,
      updated.meetingLink,
      updated.location,
      updated.contactPerson,
      updated.contactInfo,
      updated.notes,
      true,
    );

    try {
      await sendEmail({
        email: updated.jobseeker.email,
        fromName: `${updated.employer.name} (${updated.employer.email}) via Job Finder`,
        replyTo: updated.employer.email,
        subject: `Interview Rescheduled: ${updated.title} at ${updated.job.title}`,
        html: emailHtml,
      });
    } catch (err) {
      console.error("Rescheduling email failed:", err);
    }

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;

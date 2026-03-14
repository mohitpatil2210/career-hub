const express = require("express");
const router = express.Router();
const Job = require("../models/Job");
const Application = require("../models/Application");

const auth = require("../middleware/auth");

// public route: list ALL employer jobs (no auth)
router.get("/me/jobs", auth, async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user.id }).sort({
      createdAt: -1,
    });
    res.json(jobs);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// private route: list applications for MY jobs
router.get("/me/applications", auth, async (req, res) => {
  try {
    const apps = await Application.find()
      .populate({
        path: "job",
        match: { employer: req.user.id },
        select: "title",
      })
      .populate("applicant", "name email mobile resumeUrl")
      .exec();

    // Filter out applications that don't belong to this employer's jobs
    const filtered = apps.filter((a) => a.job !== null);

    res.json(filtered);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

router.get("/:employerId/applications", async (req, res) => {
  try {
    const employerId = req.params.employerId;

    const apps = await Application.find()
      .populate({
        path: "job",
        match: { employer: employerId },
        select: "title",
      })
      .populate("applicant", "name email mobile")
      .exec();

    const filtered = apps.filter((a) => a.job !== null);

    res.json(filtered);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;

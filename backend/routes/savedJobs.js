const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const SavedJob = require("../models/SavedJob");
const Job = require("../models/Job");

// @route   POST api/saved-jobs/:id
// @desc    Save a job
// @access  Private (Jobseeker)
router.post("/:id", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const jobId = req.params.id;

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ msg: "Job not found" });

    // Check if already saved
    let saved = await SavedJob.findOne({ user: userId, job: jobId });
    if (saved) {
      return res.status(400).json({ msg: "Job already saved" });
    }

    saved = new SavedJob({
      user: userId,
      job: jobId,
    });

    await saved.save();
    res.json({ msg: "Job saved successfully", saved });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// @route   DELETE api/saved-jobs/:id
// @desc    Unsave a job
// @access  Private (Jobseeker)
router.delete("/:id", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const jobId = req.params.id;

    const saved = await SavedJob.findOneAndDelete({ user: userId, job: jobId });
    if (!saved) {
      return res.status(404).json({ msg: "Saved job not found" });
    }

    res.json({ msg: "Job unsaved successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// @route   GET api/saved-jobs
// @desc    Get all saved jobs for a user
// @access  Private (Jobseeker)
router.get("/", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const savedJobs = await SavedJob.find({ user: userId })
      .populate({
        path: "job",
        populate: {
          path: "employer",
          select: "name logo",
        },
      })
      .sort({ createdAt: -1 });

    res.json(savedJobs);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// @route   GET api/saved-jobs/check/:id
// @desc    Check if a job is saved
// @access  Private (Jobseeker)
router.get("/check/:id", auth, async (req, res) => {
  try {
    const userId = req.user.id;
    const jobId = req.params.id;

    const saved = await SavedJob.findOne({ user: userId, job: jobId });
    res.json({ saved: !!saved });
  } catch (err) {
    res.status(500).send("Server error");
  }
});

module.exports = router;

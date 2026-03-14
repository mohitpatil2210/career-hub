const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const multer = require("multer");
const path = require("path");
const User = require("../models/User");

// multer setup
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  },
});
const upload = multer({ storage, limits: { fileSize: 5 * 1024 * 1024 } });

const bcrypt = require("bcryptjs");
const Application = require("../models/Application");

// get my profile
router.get("/me", auth, async (req, res) => {
  const user = await User.findById(req.user.id).select("-password");
  res.json(user);
});

// update profile (text fields)
router.put("/me", auth, async (req, res) => {
  try {
    const { name, skills, mobile } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (skills) updates.skills = skills;
    if (mobile) updates.mobile = mobile;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true },
    ).select("-password");
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// change password
router.put("/change-password", auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Incorrect current password" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    // Use updateOne to avoid full document validation (if mobile is missing in older docs)
    await User.updateOne(
      { _id: user._id },
      { $set: { password: hashedPassword } },
    );

    res.json({ msg: "Password changed successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
});

// upload resume
router.post("/me/resume", auth, upload.single("resume"), async (req, res) => {
  if (!req.file) return res.status(400).json({ msg: "No file uploaded" });
  const url = "/uploads/" + req.file.filename;
  const user = await User.findById(req.user.id);
  user.resumeUrl = url;
  await user.save();
  res.json({ msg: "Uploaded", resumeUrl: url });
});

router.get("/my-applications/:userId", auth, async (req, res) => {
  try {
    const apps = await Application.find({
      applicant: req.params.userId,
    }).populate("job", "title company location");

    res.json(apps);
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;

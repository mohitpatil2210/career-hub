const express = require("express");
const router = express.Router();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");
const User = require("../models/User");
const sendEmail = require("../utils/emailService");
const dotenv = require("dotenv");
dotenv.config();

// register
// register
router.post("/register", async (req, res) => {
  try {
    let { name, email, password, mobile, role } = req.body;

    /* ================= VALIDATION ================= */

    // Trim values
    name = name?.trim();
    email = email?.trim().toLowerCase();
    mobile = mobile?.trim();

    // Name validation (Only alphabets + space)
    if (!/^[A-Za-z ]+$/.test(name)) {
      return res.status(400).json({
        msg: "Name must contain only alphabets",
      });
    }

    // Email validation
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({
        msg: "Invalid email format",
      });
    }

    // Mobile validation (Only 10 digits)
    if (!/^[0-9]{10}$/.test(mobile)) {
      return res.status(400).json({
        msg: "Mobile must be exactly 10 digits",
      });
    }

    // Password validation (Min 8)
    if (!password || password.length < 8) {
      return res.status(400).json({
        msg: "Password must be at least 8 characters",
      });
    }

    // Role validation
    if (!["jobseeker", "employer"].includes(role)) {
      role = "jobseeker";
    }

    /* ================= CHECK USER ================= */

    let user = await User.findOne({ email });
    if (user) {
      return res.status(400).json({
        msg: "User already exists",
      });
    }

    /* ================= HASH PASSWORD ================= */

    const salt = await bcrypt.genSalt(10);
    const hashed = await bcrypt.hash(password, salt);

    /* ================= CREATE USER ================= */

    user = new User({
      name,
      email,
      mobile,
      password: hashed,
      role,
      verified: true,
    });

    await user.save();

    /* ================= RESPONSE ================= */

    res.json({
      msg: "Registered successfully",
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      msg: "Server error",
    });
  }
});

// verify email
router.post("/verify", async (req, res) => {
  try {
    const { email, token } = req.body;
    const user = await User.findOne({ email, verifyToken: token });
    if (!user) return res.status(400).json({ msg: "Invalid token" });
    user.verified = true;
    user.verifyToken = undefined;
    await user.save();
    res.json({ msg: "Verified" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// login
router.post("/login", async (req, res) => {
  try {
    let { email, password } = req.body;

    /* ================= VALIDATION ================= */

    email = email?.trim().toLowerCase();
    password = password?.trim();

    if (!email || !password) {
      return res.status(400).json({
        msg: "Email and password are required",
      });
    }

    // Email format check
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({
        msg: "Invalid email format",
      });
    }

    /* ================= FIND USER ================= */

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({
        msg: "Invalid email or password",
      });
    }

    if (user.isBlocked && user.blockReason !== "inactivity") {
      return res.status(403).json({
        msg: "Your account is blocked. Please contact admin.",
      });
    }

    /* ================= PASSWORD CHECK ================= */

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        msg: "Invalid email or password",
      });
    }

    /* ================= UNBLOCK & UPDATE LOGIN ================= */

    user.lastLogin = new Date();
    if (user.isBlocked && user.blockReason === "inactivity") {
      user.isBlocked = false;
      user.blockReason = null;
    }
    await user.save();

    /* ================= TOKEN ================= */

    const payload = {
      user: {
        id: user._id,
        role: user.role,
      },
    };

    const token = jwt.sign(
      payload,
      process.env.JWT_SECRET || "change_this_secret",
      { expiresIn: "7d" },
    );

    /* ================= RESPONSE ================= */

    res.json({
      msg: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({
      msg: "Server error",
    });
  }
});

// request password reset (generate token)
router.post("/request-reset", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res
        .status(400)
        .json({ msg: "Please provide a valid email address" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      // For security, don't reveal if user exists. Just say email sent.
      return res.json({
        msg: "If an account exists with that email, a reset link has been sent.",
      });
    }

    const resetToken = uuidv4();
    user.resetToken = resetToken;
    await user.save();

    // Send reset email
    const resetUrl = `${process.env.CLIENT_URL || "http://localhost:3000"}/reset-password?token=${resetToken}&email=${email}`;

    try {
      await sendEmail({
        email: user.email,
        subject: "Password Reset Request - Job Finder",
        message: `You requested a password reset. Please click the link below to reset your password:\n\n${resetUrl}\n\nIf you did not request this, please ignore this email.`,
        html: `
          <div style="font-family: sans-serif; max-width: 600px; margin: auto; padding: 20px; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #4F46E5;">Password Reset</h2>
            <p>You requested to reset your password for your Job Finder account.</p>
            <p>Click the button below to set a new password:</p>
            <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #4F46E5; color: white; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 20px 0;">Reset Password</a>
            <p style="font-size: 12px; color: #666;">If the button doesn't work, copy and paste this link into your browser:</p>
            <p style="font-size: 12px; color: #4F46E5;">${resetUrl}</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="font-size: 12px; color: #999;">If you didn't request this, you can safely ignore this email.</p>
          </div>
        `,
      });
    } catch (emailErr) {
      console.error("Reset email failed:", emailErr);
      return res.status(500).json({ msg: "Failed to send reset email" });
    }

    res.json({
      msg: "If an account exists with that email, a reset link has been sent.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// perform reset
router.post("/reset", async (req, res) => {
  try {
    const { email, token, newPassword } = req.body;

    if (!email || !token || !newPassword) {
      return res.status(400).json({ msg: "Missing required fields" });
    }

    if (newPassword.length < 8) {
      return res
        .status(400)
        .json({ msg: "Password must be at least 8 characters" });
    }

    const user = await User.findOne({ email, resetToken: token });
    if (!user)
      return res.status(400).json({ msg: "Invalid or expired reset token" });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    user.resetToken = undefined;
    await user.save();

    res.json({
      msg: "Password updated successfully. You can now login with your new password.",
    });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

module.exports = router;

const express = require("express");
const router = express.Router();
const Contact = require("../models/Contact");
const sendEmail = require("../utils/emailService");
const { notifyAdmin } = require("../utils/notificationService");
const User = require("../models/User");

router.post("/", async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name || !email || !subject || !message) {
      return res.status(400).json({ msg: "Please fill all fields" });
    }

    const newMessage = new Contact({
      name,
      email,
      subject,
      message,
    });

    await newMessage.save();

    // Optionally send email to admin
    try {
      await sendEmail({
        email: process.env.EMAIL_FROM, // Send to admin email
        fromName: `${name} (${email}) via Contact Form`,
        replyTo: email,
        subject: `New Contact Message: ${subject}`,
        message: `You have a new contact message from ${name} (${email}):\n\n${message}`,
      });

      // Send in-app notification to admin
      const sender = await User.findOne({ email });
      await notifyAdmin(
        "NEW_CONTACT_MESSAGE",
        `New message from ${name}: "${subject}"`,
        sender ? sender._id : null,
        "/admin?tab=contacts",
      );
    } catch (err) {
      console.error("Contact notifications failed:", err);
    }

    res.json({ msg: "Message sent successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).send("Server error");
  }
});

// Admin get all contact messages
router.get("/", async (req, res) => {
  try {
    const messages = await Contact.find().sort({ createdAt: -1 });
    res.json(messages);
  } catch (err) {
    res.status(500).send("Server error");
  }
});

module.exports = router;

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

dotenv.config();
const app = express();
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// simple rate limiter
const limiter = rateLimit({ windowMs: 1 * 60 * 1000, max: 100 });
app.use(limiter);

// connect db
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/jobfinder";
mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("MongoDB connected"))
  .catch((err) => console.error(err));

const User = require("./models/User");
const bcrypt = require("bcryptjs");

async function ensureAdmin() {
  const exists = await User.findOne({ role: "admin" });
  if (!exists) {
    const hash = await bcrypt.hash("Admin@123", 10);
    await User.create({
      name: "Super Admin",
      email: "admin@jobportal.com",
      password: hash,
      role: "admin",
    });
    console.log("✔ Admin created: admin@jobportal.com / Admin@123");
  }
}

ensureAdmin();

// routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/jobs", require("./routes/jobs"));
app.use("/api/employers", require("./routes/employers"));
app.use("/api/admin", require("./routes/admin"));
app.use("/api/users", require("./routes/users"));
app.use("/api/applications", require("./routes/applications"));
app.use("/api/company", require("./routes/company"));
app.use("/api/contact", require("./routes/contact"));
app.use("/api/saved-jobs", require("./routes/savedJobs"));
app.use("/api/feedback", require("./routes/feedback"));
app.use("/api/notifications", require("./routes/notifications"));
app.use("/api/resume", require("./routes/resume"));
app.use("/api/interviews", require("./routes/interviews"));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log("Server running on port", PORT));

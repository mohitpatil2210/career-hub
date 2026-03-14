const router = require("express").Router();
const fs = require("fs");
const path = require("path");
const multer = require("multer");
const puppeteer = require("puppeteer");
const auth = require("../middleware/auth");
const Resume = require("../models/Resume");

// Static directory initialization
const resumesDir = path.join(__dirname, "../uploads/resumes");
if (!fs.existsSync(resumesDir)) {
  fs.mkdirSync(resumesDir, { recursive: true });
}

// Multer Config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, resumesDir),
  filename: (req, file, cb) =>
    cb(null, `${req.user.id}-${Date.now()}${path.extname(file.originalname)}`),
});
const fileFilter = (req, file, cb) => {
  const allowed = /pdf|doc|docx/;
  const ext = allowed.test(path.extname(file.originalname).toLowerCase());
  if (ext) return cb(null, true);
  cb(new Error("Only PDF, DOC, DOCX files are allowed"));
};
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 },
});

// ======== UPLOAD RESUME ========
router.post("/upload", auth, upload.single("resumeFile"), async (req, res) => {
  try {
    if (!req.file)
      return res.status(400).json({ msg: "No file provided or invalid type" });
    const uploadedResumePath = `/uploads/resumes/${req.file.filename}`;

    let resume = await Resume.findOne({ user: req.user.id });
    if (!resume) {
      resume = new Resume({ user: req.user.id, uploadedResumePath });
    } else {
      if (resume.uploadedResumePath) {
        const oldFile = path.join(__dirname, "..", resume.uploadedResumePath);
        if (fs.existsSync(oldFile)) fs.unlinkSync(oldFile);
      }
      resume.uploadedResumePath = uploadedResumePath;
      resume.updatedAt = Date.now();
    }
    await resume.save();
    res.json(resume);
  } catch (err) {
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
});

// ======== GENERATE & SAVE RESUME ========
router.post("/build", auth, async (req, res) => {
  try {
    const { personalInfo, education, experience, skills, projects } = req.body;
    let resume = await Resume.findOne({ user: req.user.id });

    if (!resume) {
      resume = new Resume({ user: req.user.id });
    }

    // Update data
    resume.personalInfo = personalInfo;
    resume.education = education;
    resume.experience = experience;
    resume.skills = skills;
    resume.projects = projects;
    resume.updatedAt = Date.now();

    // Generate HTML for PDF
    const htmlTemplate = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 40px; }
        .header { text-align: center; border-bottom: 2px solid #0d9488; padding-bottom: 15px; margin-bottom: 20px; }
        .header h1 { margin: 0; color: #0d9488; font-size: 32px; }
        .contact { font-size: 14px; color: #666; margin-top: 5px; }
        h2 { font-size: 20px; color: #0f766e; border-bottom: 1px solid #ccc; padding-bottom: 5px; margin-top: 25px; }
        h3 { font-size: 16px; margin: 10px 0 2px 0; color: #111; }
        p { margin: 0 0 5px 0; font-size: 14px; }
        .item { margin-bottom: 15px; }
        .date { font-style: italic; color: #555; font-size: 13px; }
        ul { margin-top: 5px; font-size: 14px; padding-left: 20px; }
        .skills-container { display: flex; flex-wrap: wrap; gap: 8px; }
        .skill-badge { background: #f0fdfa; color: #0d9488; padding: 4px 10px; border-radius: 4px; font-size: 13px; font-weight: bold; border: 1px solid #ccfbf1; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>${personalInfo?.fullName || "Your Name"}</h1>
        <div class="contact">
          ${personalInfo?.email || ""} | ${personalInfo?.phone || ""} <br/>
          ${personalInfo?.address || ""} <br/>
          ${personalInfo?.linkedin ? `LinkedIn: ${personalInfo.linkedin}` : ""} | ${personalInfo?.portfolio ? `Portfolio: ${personalInfo.portfolio}` : ""}
        </div>
      </div>
      
      ${
        personalInfo?.summary
          ? `
      <h2>Professional Summary</h2>
      <p>${personalInfo.summary}</p>
      `
          : ""
      }

      ${
        experience?.length > 0
          ? `
      <h2>Experience</h2>
      ${experience
        .map(
          (exp) => `
        <div class="item">
          <h3>${exp.position} - ${exp.company}</h3>
          <div class="date">${exp.startDate || ""} to ${exp.endDate || "Present"}</div>
          <p>${exp.description || ""}</p>
        </div>
      `,
        )
        .join("")}
      `
          : ""
      }

      ${
        education?.length > 0
          ? `
      <h2>Education</h2>
      ${education
        .map(
          (edu) => `
        <div class="item">
          <h3>${edu.degree}</h3>
          <div class="date">${edu.institution} | ${edu.startDate || ""} to ${edu.endDate || ""}</div>
          <p>${edu.description || ""}</p>
        </div>
      `,
        )
        .join("")}
      `
          : ""
      }

      ${
        projects?.length > 0
          ? `
      <h2>Projects</h2>
      ${projects
        .map(
          (proj) => `
        <div class="item">
          <h3>${proj.title} ${proj.link ? `- <a style="color: #0d9488; font-size: 14px;" href="${proj.link}">Link</a>` : ""}</h3>
          <p>${proj.description || ""}</p>
        </div>
      `,
        )
        .join("")}
      `
          : ""
      }

      ${
        skills?.length > 0
          ? `
      <h2>Skills</h2>
      <div class="skills-container">
        ${skills.map((skill) => `<span class="skill-badge">${skill}</span>`).join("")}
      </div>
      `
          : ""
      }
    </body>
    </html>
    `;

    // Puppeteer generate PDF
    const browser = await puppeteer.launch({
      headless: "new",
      args: ["--no-sandbox", "--disable-setuid-sandbox"],
    });
    const page = await browser.newPage();
    await page.setContent(htmlTemplate, { waitUntil: "networkidle0" });

    const fileName = `resume-${req.user.id}-${Date.now()}.pdf`;
    const filePath = path.join(resumesDir, fileName);

    await page.pdf({
      path: filePath,
      format: "A4",
      printBackground: true,
      margin: { top: "20px", bottom: "20px" },
    });
    await browser.close();

    // Clean old generated
    if (resume.generatedResumePath) {
      const oldGenerated = path.join(
        __dirname,
        "..",
        resume.generatedResumePath,
      );
      if (fs.existsSync(oldGenerated)) fs.unlinkSync(oldGenerated);
    }

    const generatedResumePath = `/uploads/resumes/${fileName}`;
    resume.generatedResumePath = generatedResumePath;

    await resume.save();
    res.json(resume);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
});

// ======== GET MY RESUME ========
router.get("/me", auth, async (req, res) => {
  try {
    const resume = await Resume.findOne({ user: req.user.id });
    res.json(resume || {});
  } catch (error) {
    res.status(500).json({ msg: "Server Error" });
  }
});

module.exports = router;

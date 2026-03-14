const router = require("express").Router();
const Company = require("../models/Company");
const auth = require("../middleware/auth");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const { notifyAdmin } = require("../utils/notificationService");

// Ensure upload directories exist
const logosDir = path.join(__dirname, "../uploads/logos");
const bannersDir = path.join(__dirname, "../uploads/banners");
if (!fs.existsSync(logosDir)) fs.mkdirSync(logosDir, { recursive: true });
if (!fs.existsSync(bannersDir)) fs.mkdirSync(bannersDir, { recursive: true });

// Multer configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const folder =
      file.fieldname === "logo" ? "uploads/logos" : "uploads/banners";
    cb(null, path.join(__dirname, `../${folder}`));
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  },
});

const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpg|jpeg|png|webp/;
  const extname = allowedTypes.test(
    path.extname(file.originalname).toLowerCase(),
  );
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    cb(null, true);
  } else {
    cb(new Error("Only jpg, jpeg, png, and webp files are allowed"));
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }, // 2MB limit
});

/* ================= GET ALL COMPANIES ================= */

router.get("/", async (req, res) => {
  try {
    const companies = await Company.find().populate(
      "owner",
      "name email mobile isBlocked",
    );
    const activeCompanies = companies.filter(
      (c) => c.owner && !c.owner.isBlocked,
    );
    res.json(activeCompanies);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

/* ================= GET MY COMPANY ================= */

router.get("/me", auth, async (req, res) => {
  try {
    const company = await Company.findOne({ owner: req.user.id }).populate(
      "owner",
      "name email mobile",
    );
    res.json(company);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server error");
  }
});

/* ================= CREATE COMPANY ================= */

router.post(
  "/",
  auth,
  upload.fields([
    { name: "logo", maxCount: 1 },
    { name: "banner", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const exist = await Company.findOne({ owner: req.user.id });

      if (exist) {
        if (req.files) {
          if (req.files.logo) fs.unlinkSync(req.files.logo[0].path);
          if (req.files.banner) fs.unlinkSync(req.files.banner[0].path);
        }
        return res.status(400).json({ msg: "Company already exists" });
      }

      // Strip sensitive fields from body
      const { _id, owner, createdAt, updatedAt, __v, ...companyData } =
        req.body;

      if (req.files && req.files.logo) {
        companyData.logo = `/uploads/logos/${req.files.logo[0].filename}`;
      }
      if (req.files && req.files.banner) {
        companyData.banner = `/uploads/banners/${req.files.banner[0].filename}`;
      }

      const company = new Company({
        ...companyData,
        owner: req.user.id,
      });

      await company.save();

      // Notify admin
      await notifyAdmin(
        "COMPANY_CREATED",
        `New company registration request: ${company.name}`,
        req.user.id,
        `/admin?tab=companies`,
      );

      res.json(company);
    } catch (err) {
      console.error("Create Company Error:", err);
      res.status(500).json({ msg: "Server error", error: err.message });
    }
  },
);

/* ================= UPDATE COMPANY ================= */

router.put(
  "/",
  auth,
  upload.fields([
    { name: "logo", maxCount: 1 },
    { name: "banner", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const company = await Company.findOne({ owner: req.user.id });
      if (!company) {
        if (req.files) {
          if (req.files.logo) fs.unlinkSync(req.files.logo[0].path);
          if (req.files.banner) fs.unlinkSync(req.files.banner[0].path);
        }
        return res.status(404).json({ msg: "Company not found" });
      }

      // Strip sensitive fields from body
      const { _id, owner, createdAt, updatedAt, __v, ...updateData } = req.body;

      if (req.files && req.files.logo) {
        if (company.logo) {
          const oldPath = path.join(__dirname, `..${company.logo}`);
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        updateData.logo = `/uploads/logos/${req.files.logo[0].filename}`;
      }
      if (req.files && req.files.banner) {
        if (company.banner) {
          const oldPath = path.join(__dirname, `..${company.banner}`);
          if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
        }
        updateData.banner = `/uploads/banners/${req.files.banner[0].filename}`;
      }

      const updatedCompany = await Company.findOneAndUpdate(
        { owner: req.user.id },
        { $set: updateData },
        { new: true },
      );

      res.json(updatedCompany);
    } catch (err) {
      console.error("Update Company Error:", err);
      res.status(500).json({ msg: "Server error", error: err.message });
    }
  },
);

/* ================= GET COMPANY BY OWNER ID (PUBLIC) ================= */

router.get("/:ownerId", async (req, res) => {
  try {
    const company = await Company.findOne({
      owner: req.params.ownerId,
    }).populate("owner", "name email mobile isBlocked");

    if (!company || (company.owner && company.owner.isBlocked)) {
      return res
        .status(404)
        .json({ msg: "Company not found or employer has been restricted" });
    }
    res.json(company);
  } catch (err) {
    console.error(err.message);
    if (err.kind === "ObjectId") {
      return res.status(400).json({ msg: "Invalid Company ID" });
    }
    res.status(500).send("Server error");
  }
});

// Route to delete company and related images
router.delete("/:id", auth, async (req, res) => {
  try {
    const companyId = req.params.id;

    const company = await Company.findById(companyId);
    if (!company) {
      return res.status(404).json({ msg: "Company not found" });
    }

    // Check ownership or admin
    if (company.owner.toString() !== req.user.id) {
      // Allow admins if needed, assuming user role is checked.
      // However this route uses simple `auth`.
      // We can ensure only the user who owns it can delete.
      return res.status(401).json({ msg: "Not authorized" });
    }

    if (company.logo) {
      const logoPath = path.join(__dirname, `..${company.logo}`);
      if (fs.existsSync(logoPath)) fs.unlinkSync(logoPath);
    }
    if (company.banner) {
      const bannerPath = path.join(__dirname, `..${company.banner}`);
      if (fs.existsSync(bannerPath)) fs.unlinkSync(bannerPath);
    }

    await Company.findByIdAndDelete(companyId);

    res
      .status(200)
      .json({ message: "Company and related images deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

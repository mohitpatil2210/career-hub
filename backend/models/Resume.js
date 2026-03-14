const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ResumeSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true },
  personalInfo: {
    fullName: String,
    email: String,
    phone: String,
    address: String,
    linkedin: String,
    portfolio: String,
    summary: String,
  },
  education: [
    {
      institution: String,
      degree: String,
      startDate: String,
      endDate: String,
      description: String,
    },
  ],
  experience: [
    {
      company: String,
      position: String,
      startDate: String,
      endDate: String,
      description: String,
    },
  ],
  skills: [String],
  projects: [
    {
      title: String,
      link: String,
      description: String,
    },
  ],
  generatedResumePath: { type: String }, // Path for puppeteer generated PDF
  uploadedResumePath: { type: String }, // Path for manually uploaded resume
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Resume", ResumeSchema);

const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const ApplicationSchema = new Schema({
  job: { type: Schema.Types.ObjectId, ref: "Job" },
  applicant: { type: Schema.Types.ObjectId, ref: "User" },
  coverLetter: { type: String },
  resumePath: { type: String, required: true },
  mobile: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: [
      "pending",
      "reviewing",
      "accepted",
      "rejected",
      "shortlisted",
      "hired",
    ],
    default: "pending",
  },
});

module.exports = mongoose.model("Application", ApplicationSchema);

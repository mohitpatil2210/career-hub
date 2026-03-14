const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const NotificationSchema = new Schema({
  recipient: {
    type: Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  sender: {
    type: Schema.Types.ObjectId,
    ref: "User",
  },
  type: {
    type: String,
    enum: [
      "COMPANY_CREATED",
      "JOB_POSTED",
      "APPLICATION_STATUS_CHANGED",
      "COMPANY_APPROVED",
      "COMPANY_DISAPPROVED",
      "JOB_APPROVED",
      "JOB_REJECTED",
      "JOB_APPLIED",
      "INTERVIEW_SCHEDULED",
      "INTERVIEW_DECISION",
      "NEW_CONTACT_MESSAGE",
      "CONTACT_REPLY",
      "SMART_MATCH",
    ],
    required: true,
  },
  message: {
    type: String,
    required: true,
  },
  link: {
    type: String, // Optional link to redirect user (e.g., job details, company profile)
  },
  read: {
    type: Boolean,
    default: false,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Notification", NotificationSchema);

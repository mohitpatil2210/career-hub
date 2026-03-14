const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const UserSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  mobile: {
    type: String
  },
  role: {
    type: String,
    enum: ["jobseeker", "employer", "admin"],
    default: "jobseeker",
  },
  skills: [{ type: String }],
  verified: { type: Boolean, default: false },
  verifyToken: { type: String },
  resetToken: { type: String },
  isBlocked: { type: Boolean, default: false },
  blockReason: { type: String, enum: ["admin", "inactivity", null], default: null },
  lastLogin: { type: Date, default: null },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("User", UserSchema);

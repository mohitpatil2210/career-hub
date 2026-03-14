const mongoose = require("mongoose");

const CompanySchema = new mongoose.Schema(
  {
    name: { type: String, required: true },

    logo: { type: String, default: "" },

    banner: { type: String, default: "" },

    industry: { type: String, required: true },

    website: { type: String, default: "" },

    location: { type: String, required: true },

    employees: { type: Number, default: 0 },

    founded: { type: String, default: "" },

    about: { type: String, required: true },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "disapproved"],
      default: "pending",
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Company", CompanySchema);

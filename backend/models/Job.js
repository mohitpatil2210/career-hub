const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const JobSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
    },

    location: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    type: {
      type: String,
      enum: ["Full-time", "Part-time", "Contract", "Internship"],
      required: true,
    },

    vacancy: {
      type: Number,
      required: true,
      min: 1,
    },

    salary: {
      type: Number,
      required: true,
      min: 0,
    },

    salaryType: {
      type: String,
      enum: ["monthly", "yearly"],
      required: true,
    },

    experience: {
      type: String,
      enum: ["Fresher", "1-3 Years", "3-5 Years", "5+ Years"],
      required: true,
    },

    skills: [
      {
        type: String,
        trim: true,
      },
    ],

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    employer: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    status: {
      type: String,
      enum: ["pending", "approved", "disapproved", "closed"],
      default: "pending",
    },
  },
  {
    timestamps: true, // auto createdAt + updatedAt
  },
);

module.exports = mongoose.model("Job", JobSchema);

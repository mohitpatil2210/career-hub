const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const SavedJobSchema = new Schema(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    job: {
      type: Schema.Types.ObjectId,
      ref: "Job",
      required: true,
    },
  },
  { timestamps: true },
);

// Ensure a user can only save a job once
SavedJobSchema.index({ user: 1, job: 1 }, { unique: true });

module.exports = mongoose.model("SavedJob", SavedJobSchema);

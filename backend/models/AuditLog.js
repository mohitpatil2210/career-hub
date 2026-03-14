const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const AuditLogSchema = new Schema(
    {
        action: {
            type: String, // e.g., "JOB_APPROVED", "USER_BLOCKED", "COMPANY_REJECTED"
            required: true,
        },
        details: {
            type: String,
            required: true,
        },
        admin: {
            type: Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        targetId: {
            type: Schema.Types.ObjectId, // ID of the job, user, or company acted upon
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model("AuditLog", AuditLogSchema);

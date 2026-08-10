const mongoose = require("mongoose");

// Caches a Gemini job-match result per (userId, jobId) pair so re-opening
// the same job's apply panel doesn't burn another free-tier API call - the
// unique compound index below is what makes findOneAndUpdate({upsert:true})
// safe to call repeatedly without creating duplicates.
const aiJobMatchSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    jobId: { type: mongoose.Schema.Types.ObjectId, required: true },
    matchScore: { type: Number, required: true, min: 0, max: 100 },
    strengths: { type: [String], default: [] },
    skillGaps: { type: [String], default: [] },
    sopTip: { type: String, required: true },
  },
  { timestamps: true }
);

aiJobMatchSchema.index({ userId: 1, jobId: 1 }, { unique: true });

module.exports = mongoose.model("AiJobMatch", aiJobMatchSchema);

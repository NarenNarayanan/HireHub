const express = require("express");
const { z } = require("zod");

const jwtAuth = require("../lib/jwtAuth");
const validate = require("../lib/validate");
const Job = require("../db/Job");
const JobApplicant = require("../db/JobApplicant");
const AiJobMatch = require("../db/AiJobMatch");
const { getJobMatch, isConfigured } = require("../lib/gemini");

const router = express.Router();

const jobMatchRequestSchema = z.object({
  jobId: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid job id"),
  // Lets the frontend offer a "Recalculate" button that bypasses the cache -
  // useful after someone updates their skills/education and wants a fresh
  // score, without making every request skip the cache by default.
  refresh: z.boolean().optional().default(false),
});

// Defensive re-check of Gemini's output shape. responseSchema makes the
// model very likely to comply, but "very likely" isn't "guaranteed", and
// this is the boundary of the system where untrusted (model-generated)
// data enters the database - worth validating same as any other input.
const matchResultSchema = z.object({
  matchScore: z.number().min(0).max(100),
  strengths: z.array(z.string()).min(1).max(6),
  skillGaps: z.array(z.string()).max(6),
  sopTip: z.string().min(1),
});

router.post("/job-match", jwtAuth, validate(jobMatchRequestSchema), async (req, res) => {
  if (req.user.type !== "applicant") {
    return res.status(401).json({ message: "Only applicants can request a job match" });
  }

  const { jobId, refresh } = req.body;
  const userId = req.user._id;

  try {
    if (!refresh) {
      const cached = await AiJobMatch.findOne({ userId, jobId });
      if (cached) {
        return res.json({
          matchScore: cached.matchScore,
          strengths: cached.strengths,
          skillGaps: cached.skillGaps,
          sopTip: cached.sopTip,
          cached: true,
        });
      }
    }

    if (!isConfigured()) {
      return res.status(500).json({
        message:
          "AI matching isn't configured. Set GEMINI_API_KEY in the backend environment.",
      });
    }

    const [job, applicant] = await Promise.all([
      Job.findById(jobId),
      JobApplicant.findOne({ userId }),
    ]);
    if (!job) return res.status(404).json({ message: "Job does not exist" });
    if (!applicant) return res.status(404).json({ message: "Applicant profile not found" });

    let raw;
    try {
      raw = await getJobMatch({ job, applicant });
    } catch (err) {
      if (err.status === 429) {
        return res.status(429).json({
          message: "AI matching has hit its free-tier rate limit. Try again in a minute.",
        });
      }
      console.error("Gemini request failed:", err.status, err.body || err.message);
      return res.status(502).json({ message: "AI matching is temporarily unavailable." });
    }

    const parsed = matchResultSchema.safeParse(raw);
    if (!parsed.success) {
      console.error("Gemini returned an unexpected shape:", raw, parsed.error.issues);
      return res.status(502).json({ message: "AI matching returned an unexpected response." });
    }

    const saved = await AiJobMatch.findOneAndUpdate(
      { userId, jobId },
      { $set: parsed.data },
      { upsert: true, new: true }
    );

    return res.json({
      matchScore: saved.matchScore,
      strengths: saved.strengths,
      skillGaps: saved.skillGaps,
      sopTip: saved.sopTip,
      cached: false,
    });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: "Could not generate a job match" });
  }
});

module.exports = router;

const express = require("express");
const jwtAuth = require("../lib/jwtAuth");
const Job = require("../db/Job");
const Application = require("../db/Application");

const router = express.Router();

// All the statuses that exist on an Application, in the order the funnel
// chart should display them - matches the Momentum Strip's stage ordering
// on the frontend, plus the two terminal "didn't proceed" states.
const FUNNEL_ORDER = ["applied", "shortlisted", "accepted", "finished", "rejected", "cancelled"];

router.get("/summary", jwtAuth, async (req, res) => {
  const user = req.user;
  if (user.type !== "recruiter") {
    return res.status(401).json({ message: "Only recruiters can view analytics" });
  }

  try {
    const [jobCount, funnelRaw, dailyRaw, topJobsRaw] = await Promise.all([
      Job.countDocuments({ userId: user._id }),

      Application.aggregate([
        { $match: { recruiterId: user._id } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),

      // Applications received per day, last 30 days - the trend line.
      Application.aggregate([
        {
          $match: {
            recruiterId: user._id,
            dateOfApplication: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$dateOfApplication" } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),

      // Which of this recruiter's jobs have drawn the most applicants.
      Application.aggregate([
        { $match: { recruiterId: user._id } },
        { $group: { _id: "$jobId", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 5 },
        {
          $lookup: {
            from: "jobs",
            localField: "_id",
            foreignField: "_id",
            as: "job",
          },
        },
        { $unwind: "$job" },
        { $project: { _id: 0, jobId: "$_id", title: "$job.title", count: 1 } },
      ]),
    ]);

    const funnelMap = Object.fromEntries(funnelRaw.map((r) => [r._id, r.count]));
    const funnel = FUNNEL_ORDER.map((status) => ({ status, count: funnelMap[status] || 0 }));
    const totalApplications = funnelRaw.reduce((sum, r) => sum + r.count, 0);

    const daily = dailyRaw.map((r) => ({ date: r._id, count: r.count }));

    return res.json({
      jobCount,
      totalApplications,
      funnel,
      daily,
      topJobs: topJobsRaw,
    });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: "Could not load analytics" });
  }
});

module.exports = router;

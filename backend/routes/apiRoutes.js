const express = require("express");
const mongoose = require("mongoose");
const jwtAuth = require("../lib/jwtAuth");

const User = require("../db/User");
const JobApplicant = require("../db/JobApplicant");
const Recruiter = require("../db/Recruiter");
const Job = require("../db/Job");
const Application = require("../db/Application");
const Rating = require("../db/Rating");
const validate = require("../lib/validate");
const { sendStatusChangeEmail } = require("../lib/resend");
const {
  jobCreateSchema,
  jobUpdateSchema,
  applicationCreateSchema,
  applicationStatusSchema,
  ratingSchema,
  userUpdateSchema,
} = require("../lib/schemas");

const router = express.Router();

// ---------- small shared helpers ----------

// Turns repeated ?asc=field&desc=otherField query params into a Mongo sort object.
const buildSortOptions = (query) => {
  let sortOptions = {};

  const applyDirection = (value, direction) => {
    if (!value) return;
    const keys = Array.isArray(value) ? value : [value];
    keys.forEach((key) => {
      sortOptions[key] = direction;
    });
  };

  applyDirection(query.asc, 1);
  applyDirection(query.desc, -1);

  return sortOptions;
};

// Recomputes the average of every rating for a given (category, receiverId) pair
// and writes it back onto the rated document (a Job or a JobApplicant profile).
const recalculateAverageRating = async ({ category, receiverId, targetModel, targetFilter }) => {
  const [result] = await Rating.aggregate([
    {
      $match: {
        receiverId: new mongoose.Types.ObjectId(receiverId),
        category,
      },
    },
    {
      $group: {
        _id: {},
        average: { $avg: "$rating" },
      },
    },
  ]);

  if (!result) {
    throw new Error("Error while calculating rating");
  }

  const updated = await targetModel.findOneAndUpdate(targetFilter, {
    $set: { rating: result.average },
  });

  if (updated === null) {
    throw new Error("Error while updating average rating");
  }
};

// ============================================================
// JOBS
// ============================================================

// Create a new job posting (recruiters only)
router.post("/jobs", jwtAuth, validate(jobCreateSchema), async (req, res) => {
  const user = req.user;

  if (user.type !== "recruiter") {
    return res.status(401).json({
      message: "You don't have permissions to add jobs",
    });
  }

  const data = req.body;

  const job = new Job({
    userId: user._id,
    title: data.title,
    maxApplicants: data.maxApplicants,
    maxPositions: data.maxPositions,
    dateOfPosting: data.dateOfPosting,
    deadline: data.deadline,
    skillsets: data.skillsets,
    jobType: data.jobType,
    duration: data.duration,
    salary: data.salary,
    rating: data.rating,
  });

  try {
    await job.save();
    return res.json({ message: "Job added successfully to the database" });
  } catch (err) {
    return res.status(400).json(err);
  }
});

// List jobs. Supports filtering (title search, job type, salary range, duration)
// and sorting, and can be scoped to "my jobs" for a recruiter.
router.get("/jobs", jwtAuth, async (req, res) => {
  const user = req.user;
  const query = req.query;

  let filters = {};

  if (user.type === "recruiter" && query.myjobs) {
    filters.userId = user._id;
  }

  if (query.q) {
    filters.title = { $regex: new RegExp(query.q, "i") };
  }

  if (query.jobType) {
    const jobTypes = Array.isArray(query.jobType) ? query.jobType : [query.jobType];
    filters.jobType = { $in: jobTypes };
  }

  if (query.salaryMin && query.salaryMax) {
    filters.$and = [
      { salary: { $gte: parseInt(query.salaryMin) } },
      { salary: { $lte: parseInt(query.salaryMax) } },
    ];
  } else if (query.salaryMin) {
    filters.salary = { $gte: parseInt(query.salaryMin) };
  } else if (query.salaryMax) {
    filters.salary = { $lte: parseInt(query.salaryMax) };
  }

  if (query.duration) {
    filters.duration = { $lt: parseInt(query.duration) };
  }

  const sortOptions = buildSortOptions(query);

  const pipeline = [
    {
      $lookup: {
        from: "recruiterinfos",
        localField: "userId",
        foreignField: "userId",
        as: "recruiter",
      },
    },
    { $unwind: "$recruiter" },
    { $match: filters },
  ];

  if (Object.keys(sortOptions).length > 0) {
    pipeline.push({ $sort: sortOptions });
  }

  try {
    const posts = await Job.aggregate(pipeline);
    if (posts == null) {
      return res.status(404).json({ message: "No job found" });
    }
    return res.json(posts);
  } catch (err) {
    return res.status(400).json(err);
  }
});

// Get a single job by id
router.get("/jobs/:id", jwtAuth, async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.id });
    if (job == null) {
      return res.status(400).json({ message: "Job does not exist" });
    }
    return res.json(job);
  } catch (err) {
    return res.status(400).json(err);
  }
});

// Update a job's editable fields (recruiter who owns it only)
router.put("/jobs/:id", jwtAuth, validate(jobUpdateSchema), async (req, res) => {
  const user = req.user;
  if (user.type !== "recruiter") {
    return res.status(401).json({
      message: "You don't have permissions to change the job details",
    });
  }

  try {
    const job = await Job.findOne({ _id: req.params.id, userId: user.id });
    if (job == null) {
      return res.status(404).json({ message: "Job does not exist" });
    }

    const data = req.body;
    if (data.maxApplicants) job.maxApplicants = data.maxApplicants;
    if (data.maxPositions) job.maxPositions = data.maxPositions;
    if (data.deadline) job.deadline = data.deadline;

    await job.save();
    return res.json({ message: "Job details updated successfully" });
  } catch (err) {
    return res.status(400).json(err);
  }
});

// Delete a job (recruiter who owns it only)
router.delete("/jobs/:id", jwtAuth, async (req, res) => {
  const user = req.user;
  if (user.type !== "recruiter") {
    return res.status(401).json({
      message: "You don't have permissions to delete the job",
    });
  }

  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, userId: user.id });
    if (job === null) {
      return res.status(401).json({
        message: "You don't have permissions to delete the job",
      });
    }
    return res.json({ message: "Job deleted successfully" });
  } catch (err) {
    return res.status(400).json(err);
  }
});

// ============================================================
// USER / PROFILE
// ============================================================

// Get the logged-in user's own profile (recruiter or applicant)
router.get("/user", jwtAuth, async (req, res) => {
  const user = req.user;
  const ProfileModel = user.type === "recruiter" ? Recruiter : JobApplicant;

  try {
    const profile = await ProfileModel.findOne({ userId: user._id });
    if (profile == null) {
      return res.status(404).json({ message: "User does not exist" });
    }
    return res.json(profile);
  } catch (err) {
    return res.status(400).json(err);
  }
});

// Get any user's public profile by their user id
router.get("/user/:id", jwtAuth, async (req, res) => {
  try {
    const account = await User.findOne({ _id: req.params.id });
    if (account === null) {
      return res.status(404).json({ message: "User does not exist" });
    }

    const ProfileModel = account.type === "recruiter" ? Recruiter : JobApplicant;
    const profile = await ProfileModel.findOne({ userId: account._id });
    if (profile === null) {
      return res.status(404).json({ message: "User does not exist" });
    }
    return res.json(profile);
  } catch (err) {
    return res.status(400).json(err);
  }
});

// Update the logged-in user's own profile
router.put("/user", jwtAuth, validate(userUpdateSchema), async (req, res) => {
  const user = req.user;
  const data = req.body;

  try {
    if (user.type === "recruiter") {
      const recruiter = await Recruiter.findOne({ userId: user._id });
      if (recruiter == null) {
        return res.status(404).json({ message: "User does not exist" });
      }
      if (data.name) recruiter.name = data.name;
      if (data.contactNumber) recruiter.contactNumber = data.contactNumber;
      if (data.bio) recruiter.bio = data.bio;

      await recruiter.save();
    } else {
      const applicant = await JobApplicant.findOne({ userId: user._id });
      if (applicant == null) {
        return res.status(404).json({ message: "User does not exist" });
      }
      if (data.name) applicant.name = data.name;
      if (data.education) applicant.education = data.education;
      if (data.skills) applicant.skills = data.skills;
      if (data.resume) applicant.resume = data.resume;
      if (data.profile) applicant.profile = data.profile;

      await applicant.save();
    }
    return res.json({ message: "User information updated successfully" });
  } catch (err) {
    return res.status(400).json(err);
  }
});

// ============================================================
// APPLICATIONS
// ============================================================

// Apply for a job. Rules enforced (in order): can't double-apply, the job must
// still have open slots, the applicant can have at most 10 active applications,
// and can't apply anywhere new while already holding an accepted offer.
router.post("/jobs/:id/applications", jwtAuth, validate(applicationCreateSchema), async (req, res) => {
  const user = req.user;
  if (user.type !== "applicant") {
    return res.status(401).json({
      message: "You don't have permissions to apply for a job",
    });
  }

  const data = req.body;
  const jobId = req.params.id;

  try {
    const existingApplication = await Application.findOne({
      userId: user._id,
      jobId,
      status: { $nin: ["deleted", "accepted", "cancelled"] },
    });
    if (existingApplication !== null) {
      return res.status(400).json({ message: "You have already applied for this job" });
    }

    const job = await Job.findOne({ _id: jobId });
    if (job === null) {
      return res.status(404).json({ message: "Job does not exist" });
    }

    const activeApplicationCount = await Application.countDocuments({
      jobId,
      status: { $nin: ["rejected", "deleted", "cancelled", "finished"] },
    });
    if (activeApplicationCount >= job.maxApplicants) {
      return res.status(400).json({ message: "Application limit reached" });
    }

    const myActiveApplicationCount = await Application.countDocuments({
      userId: user._id,
      status: { $nin: ["rejected", "deleted", "cancelled", "finished"] },
    });
    if (myActiveApplicationCount >= 10) {
      return res.status(400).json({
        message: "You have 10 active applications. Hence you cannot apply.",
      });
    }

    const acceptedJobCount = await Application.countDocuments({
      userId: user._id,
      status: "accepted",
    });
    if (acceptedJobCount > 0) {
      return res.status(400).json({
        message: "You already have an accepted job. Hence you cannot apply.",
      });
    }

    const application = new Application({
      userId: user._id,
      recruiterId: job.userId,
      jobId: job._id,
      status: "applied",
      sop: data.sop,
    });
    await application.save();

    return res.json({ message: "Job application successful" });
  } catch (err) {
    return res.status(400).json(err);
  }
});

// Recruiter: list applications for one of their jobs
router.get("/jobs/:id/applications", jwtAuth, async (req, res) => {
  const user = req.user;
  if (user.type !== "recruiter") {
    return res.status(401).json({
      message: "You don't have permissions to view job applications",
    });
  }

  let filters = {
    jobId: req.params.id,
    recruiterId: user._id,
  };
  if (req.query.status) {
    filters.status = req.query.status;
  }

  try {
    const applications = await Application.find(filters).collation({ locale: "en" });
    return res.json(applications);
  } catch (err) {
    return res.status(400).json(err);
  }
});

// Get all applications belonging to the logged-in user (applicant view or recruiter view)
router.get("/applications", jwtAuth, async (req, res) => {
  const user = req.user;
  const scopeField = user.type === "recruiter" ? "recruiterId" : "userId";

  try {
    const applications = await Application.aggregate([
      {
        $lookup: {
          from: "jobapplicantinfos",
          localField: "userId",
          foreignField: "userId",
          as: "jobApplicant",
        },
      },
      { $unwind: "$jobApplicant" },
      {
        $lookup: {
          from: "jobs",
          localField: "jobId",
          foreignField: "_id",
          as: "job",
        },
      },
      { $unwind: "$job" },
      {
        $lookup: {
          from: "recruiterinfos",
          localField: "recruiterId",
          foreignField: "userId",
          as: "recruiter",
        },
      },
      { $unwind: "$recruiter" },
      { $match: { [scopeField]: user._id } },
      { $sort: { dateOfApplication: -1 } },
    ]);
    return res.json(applications);
  } catch (err) {
    return res.status(400).json(err);
  }
});

// Update an application's status.
// Applicants may only cancel their own application.
// Recruiters may shortlist/reject/accept/mark-finished applications on their jobs.
// Fire-and-forget: looks up what the email needs (applicant's address, job
// title, recruiter's display name) and hands off to Resend. Deliberately
// NOT awaited at call sites - a slow or failing email provider should never
// delay or break the status-update response itself.
async function notifyApplicantOfStatusChange({ userId, jobId, recruiterId, status }) {
  try {
    const [applicantUser, job, recruiterProfile] = await Promise.all([
      User.findById(userId),
      Job.findById(jobId),
      Recruiter.findOne({ userId: recruiterId }),
    ]);
    if (!applicantUser || !job) return;
    sendStatusChangeEmail({
      to: applicantUser.email,
      status,
      jobTitle: job.title,
      recruiterName: recruiterProfile?.name || "The recruiter",
    });
  } catch (err) {
    console.error("[email] Could not notify applicant:", err.message);
  }
}

router.put("/applications/:id", jwtAuth, validate(applicationStatusSchema), async (req, res) => {
  const user = req.user;
  const applicationId = req.params.id;
  const status = req.body.status;

  // Valid statuses: applied, shortlisted, accepted, rejected, deleted, cancelled, finished

  if (user.type !== "recruiter") {
    if (status !== "cancelled") {
      return res.status(401).json({
        message: "You don't have permissions to update job status",
      });
    }

    try {
      await Application.findOneAndUpdate(
        { _id: applicationId, userId: user._id },
        { $set: { status } }
      );
      return res.json({ message: `Application ${status} successfully` });
    } catch (err) {
      return res.status(400).json(err);
    }
  }

  if (status !== "accepted") {
    try {
      const application = await Application.findOneAndUpdate(
        {
          _id: applicationId,
          recruiterId: user._id,
          status: { $nin: ["rejected", "deleted", "cancelled"] },
        },
        { $set: { status } }
      );
      if (application === null) {
        return res.status(400).json({ message: "Application status cannot be updated" });
      }
      notifyApplicantOfStatusChange({
        userId: application.userId,
        jobId: application.jobId,
        recruiterId: user._id,
        status,
      });
      const verb = status === "finished" ? "Job" : "Application";
      return res.json({ message: `${verb} ${status} successfully` });
    } catch (err) {
      return res.status(400).json(err);
    }
  }

  // Accepting an application: enforce maxPositions, then cancel the applicant's
  // other pending applications since they can only hold one accepted offer.
  try {
    const application = await Application.findOne({
      _id: applicationId,
      recruiterId: user._id,
    });
    if (application === null) {
      return res.status(404).json({ message: "Application not found" });
    }

    const job = await Job.findOne({ _id: application.jobId, userId: user._id });
    if (job === null) {
      return res.status(404).json({ message: "Job does not exist" });
    }

    const acceptedCount = await Application.countDocuments({
      recruiterId: user._id,
      jobId: job._id,
      status: "accepted",
    });
    if (acceptedCount >= job.maxPositions) {
      return res.status(400).json({ message: "All positions for this job are already filled" });
    }

    application.status = status;
    application.dateOfJoining = req.body.dateOfJoining;
    await application.save();

    await Application.updateMany(
      {
        _id: { $ne: application._id },
        userId: application.userId,
        status: { $nin: ["rejected", "deleted", "cancelled", "accepted", "finished"] },
      },
      { $set: { status: "cancelled" } }
    );

    await Job.findOneAndUpdate(
      { _id: job._id, userId: user._id },
      { $set: { acceptedCandidates: acceptedCount + 1 } }
    );

    notifyApplicantOfStatusChange({
      userId: application.userId,
      jobId: application.jobId,
      recruiterId: user._id,
      status,
    });

    return res.json({ message: `Application ${status} successfully` });
  } catch (err) {
    return res.status(400).json(err);
  }
});

// Recruiter: list final applicants (optionally scoped to one job / one status)
router.get("/applicants", jwtAuth, async (req, res) => {
  const user = req.user;
  if (user.type !== "recruiter") {
    return res.status(400).json({ message: "You are not allowed to access applicants list" });
  }

  let filters = { recruiterId: user._id };

  if (req.query.jobId) {
    filters.jobId = new mongoose.Types.ObjectId(req.query.jobId);
  }

  if (req.query.status) {
    filters.status = Array.isArray(req.query.status)
      ? { $in: req.query.status }
      : req.query.status;
  }

  const sortOptions =
    !req.query.asc && !req.query.desc ? { _id: 1 } : buildSortOptions(req.query);

  try {
    const applicants = await Application.aggregate([
      {
        $lookup: {
          from: "jobapplicantinfos",
          localField: "userId",
          foreignField: "userId",
          as: "jobApplicant",
        },
      },
      { $unwind: "$jobApplicant" },
      {
        $lookup: {
          from: "jobs",
          localField: "jobId",
          foreignField: "_id",
          as: "job",
        },
      },
      { $unwind: "$job" },
      { $match: filters },
      { $sort: sortOptions },
    ]);

    if (applicants.length === 0) {
      return res.status(404).json({ message: "No applicants found" });
    }
    return res.json(applicants);
  } catch (err) {
    return res.status(400).json(err);
  }
});

// ============================================================
// RATINGS
// ============================================================

// Add or update a rating. Recruiters rate applicants they've accepted/finished
// with; applicants rate jobs they were accepted into/finished.
router.put("/rating", jwtAuth, validate(ratingSchema), async (req, res) => {
  const user = req.user;
  const data = req.body;
  const isRecruiter = user.type === "recruiter";

  const category = isRecruiter ? "applicant" : "job";
  const receiverId = isRecruiter ? data.applicantId : data.jobId;
  const targetModel = isRecruiter ? JobApplicant : Job;
  const targetFilter = isRecruiter ? { userId: data.applicantId } : { _id: data.jobId };
  const eligibilityFilter = isRecruiter
    ? { userId: data.applicantId, recruiterId: user._id, status: { $in: ["accepted", "finished"] } }
    : { userId: user._id, jobId: data.jobId, status: { $in: ["accepted", "finished"] } };
  const notEligibleMessage = isRecruiter
    ? "Applicant didn't worked under you. Hence you cannot give a rating."
    : "You haven't worked for this job. Hence you cannot give a rating.";

  try {
    let rating = await Rating.findOne({
      senderId: user._id,
      receiverId,
      category,
    });

    if (rating === null) {
      const eligibleCount = await Application.countDocuments(eligibilityFilter);
      if (eligibleCount === 0) {
        return res.status(400).json({ message: notEligibleMessage });
      }
      rating = new Rating({
        category,
        receiverId,
        senderId: user._id,
        rating: data.rating,
      });
    } else {
      rating.rating = data.rating;
    }

    await rating.save();
    await recalculateAverageRating({ category, receiverId, targetModel, targetFilter });

    return res.json({ message: "Rating added successfully" });
  } catch (err) {
    return res.status(400).json({ message: err.message || err });
  }
});

// Get the logged-in user's own rating for a given job/applicant
router.get("/rating", jwtAuth, async (req, res) => {
  const user = req.user;

  try {
    const rating = await Rating.findOne({
      senderId: user._id,
      receiverId: req.query.id,
      category: user.type === "recruiter" ? "applicant" : "job",
    });

    if (rating === null) {
      return res.json({ rating: -1 });
    }
    return res.json({ rating: rating.rating });
  } catch (err) {
    return res.status(400).json(err);
  }
});

module.exports = router;

const { z } = require("zod");

// Loosely mirrors the constraints already enforced by the Mongoose schemas
// in db/*.js, but runs before a DB round-trip so bad requests get a clean
// 400 with field-level messages instead of a raw Mongoose ValidationError.

const objectId = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid id");

const currentYear = new Date().getFullYear();

// endYear is an *expected* graduation year for anyone still enrolled, so it
// has to allow future dates - capping it at "now" incorrectly rejected every
// current student (the whole point of this platform). startYear gets a
// small forward buffer too, for people who've already been admitted to a
// program that hasn't started yet.
const MAX_FUTURE_START_YEARS = 1;
const MAX_FUTURE_END_YEARS = 10;

const educationEntry = z
  .object({
    institutionName: z.string().trim().min(1, "Institution name is required"),
    startYear: z.coerce
      .number()
      .int()
      .min(1930)
      .max(currentYear + MAX_FUTURE_START_YEARS),
    endYear: z.coerce
      .number()
      .int()
      .max(currentYear + MAX_FUTURE_END_YEARS)
      .optional(),
  })
  .refine((e) => e.endYear === undefined || e.endYear >= e.startYear, {
    message: "End year should be greater than or equal to start year",
    path: ["endYear"],
  });

const sopField = z
  .string()
  .default("")
  .refine((v) => v.split(" ").filter((w) => w !== "").length <= 250, {
    message: "Statement of purpose should not be greater than 250 words",
  });

// ---------- auth ----------

const signupSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  type: z.enum(["recruiter", "applicant"]),
  name: z.string().trim().min(1, "Name is required"),
  // applicant-only fields (ignored server-side for recruiter signups)
  education: z.array(educationEntry).optional(),
  skills: z.array(z.string()).optional(),
  resume: z.string().optional(),
  profile: z.string().optional(),
  // recruiter-only fields (ignored server-side for applicant signups)
  contactNumber: z.string().optional(),
  bio: z.string().max(2000).optional(),
});

// Google only ever gives us a name/email/photo - it doesn't know whether
// someone is signing up to hire or to apply, so that has to be collected
// in a short first-login step instead of at the OAuth callback itself.
const completeProfileSchema = z.object({
  type: z.enum(["recruiter", "applicant"]),
  name: z.string().trim().min(1, "Name is required"),
});

const loginSchema = z.object({
  email: z.string().trim().email("Invalid email address"),
  password: z.string().min(1, "Password is required"),
});

// ---------- jobs ----------

const jobCreateSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  maxApplicants: z.coerce.number().int().positive("maxApplicants should be greater than 0"),
  maxPositions: z.coerce.number().int().positive("maxPositions should be greater than 0"),
  deadline: z.coerce.date(),
  skillsets: z.array(z.string()).default([]),
  jobType: z.enum(["Full Time", "Part Time", "Work From Home"]),
  duration: z.coerce.number().int().min(0),
  salary: z.coerce.number().int().min(0),
});

const jobUpdateSchema = z.object({
  maxApplicants: z.coerce.number().int().positive().optional(),
  maxPositions: z.coerce.number().int().positive().optional(),
  deadline: z.coerce.date().optional(),
});

// ---------- applications ----------

const applicationCreateSchema = z.object({
  sop: sopField,
});

const applicationStatusSchema = z.object({
  status: z.enum([
    "applied",
    "shortlisted",
    "accepted",
    "rejected",
    "deleted",
    "cancelled",
    "finished",
  ]),
  dateOfJoining: z.coerce.date().optional(),
});

// ---------- ratings ----------

const ratingSchema = z
  .object({
    rating: z.coerce.number().min(0).max(5, "Rating must be between 0 and 5"),
    applicantId: objectId.optional(),
    jobId: objectId.optional(),
  })
  .refine((v) => v.applicantId || v.jobId, {
    message: "Either applicantId or jobId is required",
  });

// ---------- user profile ----------

const userUpdateSchema = z.object({
  name: z.string().trim().min(1).optional(),
  education: z.array(educationEntry).optional(),
  skills: z.array(z.string()).optional(),
  resume: z.string().optional(),
  profile: z.string().optional(),
  contactNumber: z.string().optional(),
  bio: z.string().max(2000).optional(),
});

module.exports = {
  objectId,
  signupSchema,
  completeProfileSchema,
  loginSchema,
  jobCreateSchema,
  jobUpdateSchema,
  applicationCreateSchema,
  applicationStatusSchema,
  ratingSchema,
  userUpdateSchema,
};

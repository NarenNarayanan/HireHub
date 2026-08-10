const express = require("express");
const passport = require("passport");
const jwt = require("jsonwebtoken");

const authKeys = require("../lib/authKeys");
const User = require("../db/User");
const JobApplicant = require("../db/JobApplicant");
const Recruiter = require("../db/Recruiter");
const validate = require("../lib/validate");
const jwtAuth = require("../lib/jwtAuth");
const { signupSchema, loginSchema, completeProfileSchema } = require("../lib/schemas");

const router = express.Router();

const issueToken = (user) => jwt.sign({ _id: user._id }, authKeys.jwtSecretKey);

router.post("/signup", validate(signupSchema), async (req, res) => {
  const data = req.body;

  const account = new User({
    email: data.email,
    password: data.password,
    type: data.type,
  });

  try {
    await account.save();
  } catch (err) {
    return res.status(400).json(err);
  }

  const profile =
    account.type === "recruiter"
      ? new Recruiter({
          userId: account._id,
          name: data.name,
          contactNumber: data.contactNumber,
          bio: data.bio,
        })
      : new JobApplicant({
          userId: account._id,
          name: data.name,
          education: data.education,
          skills: data.skills,
          rating: data.rating,
          resume: data.resume,
          profile: data.profile,
        });

  try {
    await profile.save();
  } catch (err) {
    // Roll back the auth record so we don't end up with an orphaned account
    // that has no matching applicant/recruiter profile.
    try {
      await User.deleteOne({ _id: account._id });
    } catch (cleanupErr) {
      return res.status(400).json({ error: cleanupErr });
    }
    return res.status(400).json(err);
  }

  return res.json({
    token: issueToken(account),
    type: account.type,
  });
});

router.post("/login", validate(loginSchema), (req, res, next) => {
  passport.authenticate("local", { session: false }, (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.status(401).json(info);
    }
    return res.json({
      token: issueToken(user),
      type: user.type,
    });
  })(req, res, next);
});

// --- Continue with Google ---

const googleConfigured = Boolean(authKeys.googleClientId && authKeys.googleClientSecret);

// Kicks off the OAuth handshake - the frontend just full-page-redirects the
// browser here, it isn't an XHR call.
router.get("/google", (req, res, next) => {
  if (!googleConfigured) {
    return res
      .status(501)
      .json({ message: "Google sign-in isn't configured on this server yet." });
  }
  return passport.authenticate("google", { scope: ["profile", "email"], session: false })(
    req,
    res,
    next
  );
});

// Google redirects the browser back here after the person approves access.
// This can't respond with JSON (there's no XHR caller waiting on it) - it
// has to redirect the browser to a frontend route that picks the token and
// role up out of the query string.
router.get(
  "/google/callback",
  passport.authenticate("google", {
    session: false,
    failureRedirect: `${authKeys.clientOrigin}/login?error=google_auth_failed`,
  }),
  (req, res) => {
    const token = issueToken(req.user);
    // type is "" for a brand-new Google account that hasn't chosen a role
    // yet - the frontend's /oauth/callback route sends it to onboarding
    // instead of straight into the app when it sees that.
    const type = req.user.type || "";
    res.redirect(
      `${authKeys.clientOrigin}/oauth/callback?token=${encodeURIComponent(token)}&type=${encodeURIComponent(type)}`
    );
  }
);

// First-login step for a Google account: choose recruiter/applicant and a
// display name, then create the matching profile document. Ordinary
// email/password signup does this in one step (POST /auth/signup) because
// it collects a role up front; Google accounts don't have one until now.
router.post("/complete-profile", jwtAuth, validate(completeProfileSchema), async (req, res) => {
  const { type, name } = req.body;
  const account = req.user;

  if (account.type) {
    return res.status(400).json({ message: "Profile is already set up" });
  }

  account.type = type;

  try {
    await account.save();
  } catch (err) {
    return res.status(400).json(err);
  }

  const profile =
    type === "recruiter"
      ? new Recruiter({ userId: account._id, name })
      : new JobApplicant({ userId: account._id, name, education: [], skills: [] });

  try {
    await profile.save();
  } catch (err) {
    // Roll the role choice back so the account isn't left in a half-set-up
    // state that /auth/complete-profile would then refuse to touch again.
    account.type = undefined;
    await account.save().catch(() => {});
    return res.status(400).json(err);
  }

  return res.json({ type: account.type });
});

module.exports = router;

require("dotenv").config();

const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const passportConfig = require("./lib/passportConfig");

const PORT = process.env.PORT || 4444;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/hirehub_db";

// --- Database connection ---
mongoose
  .connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useCreateIndex: true,
    useFindAndModify: false,
  })
  .then(() => console.log(`MongoDB connected -> ${MONGO_URI}`))
  .catch((err) => console.error("MongoDB connection error:", err));

// --- Make sure the folders used for uploaded files exist ---
// New uploads go straight to Cloudinary (routes/uploadRoutes.js) and never
// touch this disk. These folders only back the legacy /host download route
// for files uploaded before that migration - see routes/downloadRoutes.js.
const requiredDirs = ["./public", "./public/resume", "./public/profile"];
requiredDirs.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

const app = express();

// helmet sets a battery of security-related HTTP response headers
// (X-Content-Type-Options, X-Frame-Options, a conservative CSP, etc).
// contentSecurityPolicy is disabled because helmet's default CSP is
// designed for servers that render HTML; this is a pure JSON API, so
// there's no inline script/style to police, and leaving it on can add
// confusing warnings for zero benefit here. crossOriginResourcePolicy is
// relaxed to "cross-origin" so the frontend (a different origin) can still
// load anything served from /host (see routes/downloadRoutes.js) — helmet's
// default of "same-origin" would otherwise silently block those requests.
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "*",
  })
);
app.use(passportConfig.initialize());

// Throttles login/signup attempts per IP so the auth endpoints can't be
// used for credential-stuffing or account-enumeration at scale. Applied
// only to /auth, not the whole API, since the rest of the app is already
// behind jwtAuth and doesn't need the same brute-force protection.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 attempts per IP per window
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "Too many attempts. Please try again in a few minutes." },
});

// Separately throttles the Gemini-backed route. This isn't about abuse so
// much as protecting the free tier's daily quota (1500 requests/day at time
// of writing - see ai.google.dev for current limits) from being burned
// through by one over-eager client hammering "Recalculate".
const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30, // 30 job-match requests per IP per hour
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: "AI matching request limit reached. Try again in a while." },
});

// --- Route mounting ---
app.use("/auth", authLimiter, require("./routes/authRoutes"));
app.use("/api/ai", aiLimiter, require("./routes/aiRoutes"));
app.use("/api/analytics", require("./routes/analyticsRoutes"));
app.use("/api", require("./routes/apiRoutes"));
app.use("/upload", require("./routes/uploadRoutes"));
app.use("/host", require("./routes/downloadRoutes"));

app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// Safety net for anything that wasn't already caught inside a route handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server" });
});

app.listen(PORT, () => {
  console.log(`HireHub API listening on port ${PORT}`);
});

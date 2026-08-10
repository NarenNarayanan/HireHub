require("dotenv").config();

const express = require("express");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const cors = require("cors");
const fs = require("fs");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const passportConfig = require("./lib/passportConfig");

const PORT = process.env.PORT || 4444;
const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/hirehub_db";

// --------------------------------------------------
// Database connection
// --------------------------------------------------

mongoose
  .connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    useCreateIndex: true,
    useFindAndModify: false,
  })
  .then(() => console.log(`MongoDB connected -> ${MONGO_URI}`))
  .catch((err) =>
    console.error("MongoDB connection error:", err)
  );

// --------------------------------------------------
// Create required directories
// --------------------------------------------------

// New uploads go directly to Cloudinary.
// These directories are only kept for legacy files
// served through /host.

const requiredDirs = [
  "./public",
  "./public/resume",
  "./public/profile",
];

requiredDirs.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// --------------------------------------------------
// Express application
// --------------------------------------------------

const app = express();

// IMPORTANT FOR RENDER
// Render sits behind a reverse proxy and forwards
// the client's IP using X-Forwarded-For.
// This is required by express-rate-limit.
app.set("trust proxy", 1);

// --------------------------------------------------
// Security headers
// --------------------------------------------------

app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: {
      policy: "cross-origin",
    },
  })
);

// --------------------------------------------------
// Body parsing
// --------------------------------------------------

app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// express.json() is technically redundant with bodyParser.json(),
// but keeping it preserves your existing behavior.
app.use(express.json());

// --------------------------------------------------
// CORS
// --------------------------------------------------

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || "*",
  })
);

// --------------------------------------------------
// Passport
// --------------------------------------------------

app.use(passportConfig.initialize());

// --------------------------------------------------
// Authentication rate limiter
// --------------------------------------------------

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message:
      "Too many attempts. Please try again in a few minutes.",
  },
});

// --------------------------------------------------
// AI rate limiter
// --------------------------------------------------

const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    message:
      "AI matching request limit reached. Try again in a while.",
  },
});

// --------------------------------------------------
// Routes
// --------------------------------------------------

app.use(
  "/auth",
  authLimiter,
  require("./routes/authRoutes")
);

app.use(
  "/api/ai",
  aiLimiter,
  require("./routes/aiRoutes")
);

app.use(
  "/api/analytics",
  require("./routes/analyticsRoutes")
);

app.use(
  "/api",
  require("./routes/apiRoutes")
);

app.use(
  "/upload",
  require("./routes/uploadRoutes")
);

app.use(
  "/host",
  require("./routes/downloadRoutes")
);

// --------------------------------------------------
// 404 handler
// --------------------------------------------------

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

// --------------------------------------------------
// Global error handler
// --------------------------------------------------

app.use((err, req, res, next) => {
  console.error(err);

  res.status(500).json({
    message: "Something went wrong on the server",
  });
});

// --------------------------------------------------
// Start server
// --------------------------------------------------

app.listen(PORT, () => {
  console.log(`HireHub API listening on port ${PORT}`);
});
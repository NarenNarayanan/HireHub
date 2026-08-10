const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

// LEGACY: new uploads go straight to Cloudinary (see routes/uploadRoutes.js)
// and are served directly from Cloudinary's CDN URL, so nothing new ever
// lands in ./public again. This route only exists so that any resume/profile
// files uploaded before the Cloudinary migration (still referenced as
// "/host/resume/<file>" in older database records) keep working. Safe to
// delete once you've confirmed no user records still point at /host/ paths.
//
// Serves a previously uploaded file, making sure the requested name can't
// escape the intended folder via things like "..%2f..%2f" path traversal.
const serveFromDirectory = (baseDir) => (req, res) => {
  const requestedName = path.basename(req.params.file); // strips any directory components
  const fullPath = path.join(__dirname, "..", "public", baseDir, requestedName);
  const resolvedBase = path.join(__dirname, "..", "public", baseDir);

  if (!fullPath.startsWith(resolvedBase)) {
    return res.status(400).json({ message: "Invalid file name" });
  }

  fs.access(fullPath, fs.constants.F_OK, (err) => {
    if (err) {
      return res.status(404).json({ message: "File not found" });
    }
    res.sendFile(fullPath);
  });
};

router.get("/resume/:file", serveFromDirectory("resume"));
router.get("/profile/:file", serveFromDirectory("profile"));

module.exports = router;

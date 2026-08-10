const express = require("express");
const multer = require("multer");
const { v4: uuidv4 } = require("uuid");

const { cloudinary, isConfigured } = require("../lib/cloudinary");

const router = express.Router();

// 5 MB cap so an anonymous caller can't push huge uploads through.
const upload = multer({ limits: { fileSize: 5 * 1024 * 1024 } });

// Pipes the incoming file stream straight to Cloudinary — the file never
// touches this server's disk, which is what makes uploads survive a
// redeploy on hosts with an ephemeral filesystem (Render, Railway, etc).
const uploadStreamToCloudinary = (file, { resourceType, folder }) =>
  new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        resource_type: resourceType,
        folder,
        public_id: uuidv4(),
        overwrite: false,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    file.stream.pipe(uploadStream);
    file.stream.on("error", reject);
  });

router.post("/resume", upload.single("file"), async (req, res) => {
  if (!isConfigured()) {
    return res.status(500).json({
      message:
        "File storage isn't configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in the backend environment.",
    });
  }

  const { file } = req;
  if (!file) {
    return res.status(400).json({ message: "No file was uploaded" });
  }
  if (file.detectedFileExtension !== ".pdf") {
    return res.status(400).json({ message: "Invalid format" });
  }

  try {
    const result = await uploadStreamToCloudinary(file, {
      resourceType: "raw", // PDFs and other non-image/video files must use "raw"
      folder: "hirehub/resumes",
    });
    return res.json({
      message: "File uploaded successfully",
      url: result.secure_url,
    });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: "Error while uploading" });
  }
});

router.post("/profile", upload.single("file"), async (req, res) => {
  if (!isConfigured()) {
    return res.status(500).json({
      message:
        "File storage isn't configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET in the backend environment.",
    });
  }

  const { file } = req;
  if (!file) {
    return res.status(400).json({ message: "No file was uploaded" });
  }
  if (![".jpg", ".png"].includes(file.detectedFileExtension)) {
    return res.status(400).json({ message: "Invalid format" });
  }

  try {
    const result = await uploadStreamToCloudinary(file, {
      resourceType: "image",
      folder: "hirehub/profiles",
    });
    return res.json({
      message: "Profile image uploaded successfully",
      url: result.secure_url,
    });
  } catch (err) {
    console.error(err);
    return res.status(400).json({ message: "Error while uploading" });
  }
});

module.exports = router;

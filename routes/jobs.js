const express = require("express");

const jobController = require("../controllers/jobController");
const applicationController = require("../controllers/applicationController");

const { verifyToken } = require("../middleware/authMiddleware");
const { requireAdmin, requireUser } = require("../middleware/roleMiddleware");
const multer = require("multer");
const path = require("path");

const router = express.Router();

const upload = multer({
  dest: path.join(process.cwd(), "uploads"),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (_req, file, cb) => {
    const ok = file.mimetype === "application/pdf";
    cb(ok ? null : new Error("Only PDF resumes are allowed"), ok);
  },
});

function maybeUploadResume(req, res, next) {
  // Keep backward compatibility: if client sends JSON (no multipart),
  // skip multer and proceed normally.
  if (!req.is("multipart/form-data")) return next();
  return upload.single("resume")(req, res, next);
}

// Public: list jobs
router.get("/", jobController.getAllJobs);

// Admin: create/update/delete jobs
router.post("/", verifyToken, requireAdmin, jobController.createJob);
router.put("/:id", verifyToken, requireAdmin, jobController.updateJob);
router.delete("/:id", verifyToken, requireAdmin, jobController.deleteJob);

// User: apply to a job
router.post(
  "/:id/apply",
  verifyToken,
  requireUser,
  maybeUploadResume,
  applicationController.applyToJob
);

module.exports = router;


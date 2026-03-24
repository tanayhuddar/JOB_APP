const express = require("express");

const applicationController = require("../controllers/applicationController");
const { verifyToken } = require("../middleware/authMiddleware");
const { requireAdmin } = require("../middleware/roleMiddleware");

const router = express.Router();

// Protected: users/admin can view applications
router.get("/", verifyToken, applicationController.getApplications);

// New (extension): admin can change application status
router.put("/:id/status", verifyToken, requireAdmin, applicationController.updateApplicationStatus);

module.exports = router;


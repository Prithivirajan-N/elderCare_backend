const express = require("express");
const router = express.Router();

const {
  triggerSOS,
  getSOSHistory,
  updateSOSStatus,
} = require("../controllers/sosController");

const { protect } = require("../middleware/authMiddleware");

// All routes require login
router.use(protect);

// Trigger emergency SOS
router.post("/", triggerSOS);

// Get SOS history
router.get("/history", getSOSHistory);

// Update SOS status
router.patch("/:id/status", updateSOSStatus);

module.exports = router;
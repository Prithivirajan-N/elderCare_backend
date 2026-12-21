const express = require("express");
const router = express.Router();

const {
  getNotifications,
  markAsRead,
} = require("../controllers/notificationController");

const { protect } = require("../middleware/authMiddleware");

// All routes require login
router.use(protect);

// Get all notifications
router.get("/", getNotifications);

// Mark notification as read
router.patch("/:id/read", markAsRead);

module.exports = router;
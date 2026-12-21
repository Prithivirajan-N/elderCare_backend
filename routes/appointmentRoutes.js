const express = require("express");
const router = express.Router();

const {
  addAppointment,
  getAppointments,
  updateAppointment,
  cancelAppointment,
} = require("../controllers/appointmentController");

const { protect } = require("../middleware/authMiddleware");

// All routes require login
router.use(protect);

// Add appointment
router.post("/", addAppointment);

// Get all appointments
router.get("/", getAppointments);

// Update appointment
router.put("/:id", updateAppointment);

// Cancel appointment
router.patch("/:id/cancel", cancelAppointment);

module.exports = router;
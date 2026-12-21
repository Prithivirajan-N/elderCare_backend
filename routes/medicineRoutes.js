const express = require("express");
const router = express.Router();

const {
  addMedicine,
  getMedicines,
  updateMedicine,
  deleteMedicine,
  markMedicineTaken,
} = require("../controllers/medicineController");

const { protect } = require("../middleware/authMiddleware");

// All routes require login
router.use(protect);

// Add medicine
router.post("/", addMedicine);

// Get all medicines
router.get("/", getMedicines);

// Update medicine
router.put("/:id", updateMedicine);

// Delete medicine
router.delete("/:id", deleteMedicine);

// Mark medicine as taken
router.patch("/:id/taken", markMedicineTaken);

module.exports = router;
const express = require("express");
const router = express.Router();

const {
  createUser,
  getUsers,
  getProfile,
  updateProfile,
  deleteUser,
} = require("../controllers/userController");

const { protect } = require("../middleware/authMiddleware");

// All routes require login
router.use(protect);

// Create a senior citizen account
router.post("/", createUser);

// Get linked senior citizen users
router.get("/", getUsers);

// Get logged-in user's profile
router.get("/profile", getProfile);

// Update logged-in user's profile
router.put("/profile", updateProfile);

// Deactivate a linked senior citizen account
router.delete("/:id", deleteUser);

module.exports = router;
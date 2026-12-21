
const User = require("../models/User");
const bcrypt = require("bcryptjs");

// CREATE SENIOR CITIZEN
const createUser = async (req, res) => {
  try {
    if (req.user.role !== "caregiver") {
      return res.status(403).json({
        success: false,
        message: "Only caregivers can create senior accounts",
      });
    }

    const { name, email, phone, password, age, address } = req.body;

    if (!name || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 6 characters",
      });
    }

    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const senior = await User.create({
      name,
      email,
      phone,
      password: hashedPassword,
      age,
      address,
      role: "senior",
      caregiverId: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Senior citizen created successfully",
      user: {
        id: senior._id,
        name: senior.name,
        email: senior.email,
        phone: senior.phone,
        age: senior.age,
        address: senior.address,
        role: senior.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET CAREGIVER'S SENIOR CITIZENS
const getUsers = async (req, res) => {
  try {
    if (req.user.role !== "caregiver") {
      return res.status(403).json({
        success: false,
        message: "Only caregivers can view linked seniors",
      });
    }

    const users = await User.find({
      caregiverId: req.user._id,
      role: "senior",
      isActive: true,
    }).select("-password");

    res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET PROFILE
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE PROFILE
const updateProfile = async (req, res) => {
  try {
    const { name, phone, age, address } = req.body;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, phone, age, address },
      { new: true, runValidators: true }
    ).select("-password");

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE SENIOR CITIZEN (SOFT DELETE)
const deleteUser = async (req, res) => {
  try {
    if (req.user.role !== "caregiver") {
      return res.status(403).json({
        success: false,
        message: "Only caregivers can delete senior accounts",
      });
    }

    const user = await User.findOneAndUpdate(
      {
        _id: req.params.id,
        caregiverId: req.user._id,
        role: "senior",
      },
      { isActive: false },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Senior citizen not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Senior citizen deactivated successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createUser,
  getUsers,
  getProfile,
  updateProfile,
  deleteUser,
};

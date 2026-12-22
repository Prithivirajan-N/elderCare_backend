
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Generate JWT Token
const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );
};

// REGISTER
const register = async (req, res) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      age,
      address,
      role,
      caregiverName,
      caregiverEmail,
      caregiverPhone,
      caregiverRelationship,
    } = req.body;

    // Required fields validation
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

    const validRole = role || "senior";

    if (!["senior", "caregiver"].includes(validRole)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role",
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    const normalizedCaregiverEmail =
      caregiverEmail?.toLowerCase().trim() || "";

    // Validate caregiver details for senior
    if (validRole === "senior") {
      if (
        !caregiverName ||
        !normalizedCaregiverEmail ||
        !caregiverPhone ||
        !caregiverRelationship
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter all caregiver details",
        });
      }

      if (normalizedEmail === normalizedCaregiverEmail) {
        return res.status(400).json({
          success: false,
          message: "Senior and caregiver emails must be different",
        });
      }
    }

    // Check existing user
    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // Find caregiver if already registered
    let linkedCaregiver = null;

    if (validRole === "senior") {
      linkedCaregiver = await User.findOne({
        email: normalizedCaregiverEmail,
        role: "caregiver",
        isActive: true,
      });
    }

    // Create user
    const user = await User.create({
      name,
      email: normalizedEmail,
      phone,
      password: hashedPassword,
      age,
      address,
      role: validRole,

      caregiverName:
        validRole === "senior" ? caregiverName : "",

      caregiverEmail:
        validRole === "senior"
          ? normalizedCaregiverEmail
          : "",

      caregiverPhone:
        validRole === "senior" ? caregiverPhone : "",

      caregiverRelationship:
        validRole === "senior"
          ? caregiverRelationship
          : "",

      caregiverId: linkedCaregiver
        ? linkedCaregiver._id
        : null,
    });

    // If caregiver registers after senior,
    // link matching senior accounts
    if (validRole === "caregiver") {
      await User.updateMany(
        {
          role: "senior",
          caregiverEmail: normalizedEmail,
          caregiverId: null,
        },
        {
          $set: {
            caregiverId: user._id,
          },
        }
      );
    }

    res.status(201).json({
      success: true,
      message: "Registration successful",

      caregiverConnected:
        validRole === "senior"
          ? Boolean(linkedCaregiver)
          : undefined,

      message_detail:
        validRole === "senior"
          ? linkedCaregiver
            ? "Caregiver account connected successfully"
            : "Caregiver details saved. Connection will complete when caregiver registers."
          : "Caregiver registration successful",

      token: generateToken(user._id),

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        caregiverId: user.caregiverId,
        caregiverName: user.caregiverName,
        caregiverEmail: user.caregiverEmail,
        caregiverPhone: user.caregiverPhone,
        caregiverRelationship: user.caregiverRelationship,
      },
    });

  } catch (error) {
    console.error("Registration Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    const user = await User.findOne({
      email: email.toLowerCase().trim(),
    }).select("+password");

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
    }

    res.status(200).json({
      success: true,
      message: "Login successful",

      token: generateToken(user._id),

      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        caregiverId: user.caregiverId,
        caregiverName: user.caregiverName,
        caregiverEmail: user.caregiverEmail,
        caregiverPhone: user.caregiverPhone,
        caregiverRelationship: user.caregiverRelationship,
      },
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET LOGGED-IN USER
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id)
      .select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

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

module.exports = {
  register,
  login,
  getMe,
};

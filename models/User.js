
const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },

    age: {
      type: Number,
      min: 1,
    },

    address: {
      type: String,
      trim: true,
      default: "",
    },

    role: {
      type: String,
      enum: ["senior", "caregiver"],
      default: "senior",
      required: true,
    },

    // Caregiver connection
    caregiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    caregiverEmail: {
      type: String,
      lowercase: true,
      trim: true,
      default: "",
    },

    caregiverRelationship: {
      type: String,
      enum: ["Son", "Daughter", "Relative", ""],
      default: "",
    },
    caregiverName: {
  type: String,
  trim: true,
  default: "",
},

caregiverPhone: {
  type: String,
  trim: true,
  default: "",
},

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("User", userSchema);

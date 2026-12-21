
const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    dosage: {
      type: String,
      required: true,
    },

    time: {
      type: String,
      required: true,
    },

    date: {
      type: Date,
      default: Date.now,
    },

    instructions: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["pending", "taken"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Medicine", medicineSchema);

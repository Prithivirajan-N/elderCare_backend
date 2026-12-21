
const Medicine = require("../models/Medicine");

// ADD MEDICINE
const addMedicine = async (req, res) => {
  try {
    const { name, dosage, time, date, instructions } = req.body;

    if (!name || !dosage || !time) {
      return res.status(400).json({
        success: false,
        message: "Name, dosage and time are required",
      });
    }

    const medicine = await Medicine.create({
      userId: req.user._id,
      name,
      dosage,
      time,
      date,
      instructions,
    });

    res.status(201).json({
      success: true,
      message: "Medicine added successfully",
      medicine,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET MEDICINES
const getMedicines = async (req, res) => {
  try {
    const medicines = await Medicine.find({
      userId: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: medicines.length,
      medicines,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE MEDICINE
const updateMedicine = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "dosage",
      "time",
      "date",
      "instructions",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const medicine = await Medicine.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Medicine updated successfully",
      medicine,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// DELETE MEDICINE
const deleteMedicine = async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Medicine deleted successfully",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// MARK MEDICINE AS TAKEN
const markMedicineTaken = async (req, res) => {
  try {
    const medicine = await Medicine.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id,
      },
      {
        status: "taken",
      },
      {
        new: true,
      }
    );

    if (!medicine) {
      return res.status(404).json({
        success: false,
        message: "Medicine not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Medicine marked as taken",
      medicine,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addMedicine,
  getMedicines,
  updateMedicine,
  deleteMedicine,
  markMedicineTaken,
};


const Appointment = require("../models/Appointment");

// ADD APPOINTMENT
const addAppointment = async (req, res) => {
  try {
    const {
      hospitalName,
      doctorName,
      appointmentDate,
      appointmentTime,
      reason,
    } = req.body;

    if (!hospitalName || !appointmentDate || !appointmentTime) {
      return res.status(400).json({
        success: false,
        message: "Hospital name, date and time are required",
      });
    }

    const appointment = await Appointment.create({
      userId: req.user._id,
      hospitalName,
      doctorName,
      appointmentDate,
      appointmentTime,
      reason,
    });

    res.status(201).json({
      success: true,
      message: "Appointment created successfully",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET APPOINTMENTS
const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      userId: req.user._id,
    }).sort({ appointmentDate: 1 });

    res.status(200).json({
      success: true,
      count: appointments.length,
      appointments,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE APPOINTMENT
const updateAppointment = async (req, res) => {
  try {
    const allowedFields = [
      "hospitalName",
      "doctorName",
      "appointmentDate",
      "appointmentTime",
      "reason",
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const appointment = await Appointment.findOneAndUpdate(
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

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Appointment updated successfully",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// CANCEL APPOINTMENT
const cancelAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user._id,
      },
      {
        status: "cancelled",
      },
      {
        new: true,
      }
    );

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: "Appointment not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Appointment cancelled successfully",
      appointment,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  addAppointment,
  getAppointments,
  updateAppointment,
  cancelAppointment,
};

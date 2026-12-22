
const SOS = require("../models/SOS");
const User = require("../models/User");
const Notification = require("../models/Notification");

// TRIGGER SOS
const triggerSOS = async (req, res) => {
  try {
    if (req.user.role !== "senior") {
      return res.status(403).json({
        success: false,
        message: "Only senior citizens can trigger SOS",
      });
    }

    const { message, location } = req.body;

    // Create SOS record
    const sos = await SOS.create({
      userId: req.user._id,
      caregiverId: req.user.caregiverId || null,
      message: message || "Emergency! I need medical help.",
      location: location || {},
    });

    let caregiverNotified = false;

    // Find linked caregiver
    if (req.user.caregiverId) {
      const caregiver = await User.findOne({
        _id: req.user.caregiverId,
        role: "caregiver",
        isActive: true,
      });

      if (caregiver) {
        // Create notification
        const notification = await Notification.create({
          userId: caregiver._id,
          title: "SOS Emergency Alert",
          message: `${req.user.name} needs emergency help!`,
          type: "sos",
          relatedId: sos._id,
        });

        // Send real-time notification
        const io = req.app.get("io");

        if (io) {
          io.to(`user:${caregiver._id}`).emit(
            "newNotification",
            {
              _id: notification._id,
              title: notification.title,
              message: notification.message,
              type: notification.type,
              relatedId: notification.relatedId,
              createdAt: notification.createdAt,
              senior: {
                id: req.user._id,
                name: req.user.name,
                phone: req.user.phone,
              },
              location: sos.location,
            }
          );
        }

        caregiverNotified = true;
      }
    }

    res.status(201).json({
      success: true,
      message: "SOS emergency triggered successfully",
      caregiverNotified,
      sos,
    });

  } catch (error) {
    console.error("SOS Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET SOS HISTORY
const getSOSHistory = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "senior") {
      filter.userId = req.user._id;
    } else {
      filter.caregiverId = req.user._id;
    }

    const history = await SOS.find(filter)
      .populate("userId", "name phone")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: history.length,
      history,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE SOS STATUS
const updateSOSStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["acknowledged", "resolved"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid SOS status",
      });
    }

    const filter = {
      _id: req.params.id,
    };

    if (req.user.role === "caregiver") {
      filter.caregiverId = req.user._id;
    } else {
      filter.userId = req.user._id;
    }

    const sos = await SOS.findOne(filter);

    if (!sos) {
      return res.status(404).json({
        success: false,
        message: "SOS record not found",
      });
    }

    sos.status = status;

    if (status === "resolved") {
      sos.resolvedAt = new Date();
    }

    await sos.save();

    res.status(200).json({
      success: true,
      message: "SOS status updated successfully",
      sos,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  triggerSOS,
  getSOSHistory,
  updateSOSStatus,
};

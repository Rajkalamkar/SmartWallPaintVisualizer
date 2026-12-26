
const SystemConfig = require("../models/systemConfig");

// Get System Configuration
exports.getSystemConfig = async (req, res) => {
  try {
    let config = await SystemConfig.findOne();

    if (!config) {
      config = await SystemConfig.create({});
    }

    res.status(200).json({
      message: "System configuration loaded successfully.",
      config
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to load system configuration.",
      error: error.message
    });
  }
};

// Update System Configuration
exports.updateSystemConfig = async (req, res) => {
  try {
    const allowedFields = [
      "appName",
      "maxImageSizeMB",
      "maintenanceMode",
      "registrationEnabled",
      "previewDisclaimer"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (
      updates.appName !== undefined &&
      (typeof updates.appName !== "string" || !updates.appName.trim())
    ) {
      return res.status(400).json({
        message: "Application name cannot be empty."
      });
    }

    if (updates.appName !== undefined) {
      updates.appName = updates.appName.trim();
    }

    if (
      updates.maxImageSizeMB !== undefined &&
      (!Number.isFinite(Number(updates.maxImageSizeMB)) ||
        Number(updates.maxImageSizeMB) < 1 ||
        Number(updates.maxImageSizeMB) > 20)
    ) {
      return res.status(400).json({
        message: "Image size must be between 1 and 20 MB."
      });
    }

    if (
      updates.maintenanceMode !== undefined &&
      typeof updates.maintenanceMode !== "boolean"
    ) {
      return res.status(400).json({
        message: "Invalid maintenance mode value."
      });
    }

    if (
      updates.registrationEnabled !== undefined &&
      typeof updates.registrationEnabled !== "boolean"
    ) {
      return res.status(400).json({
        message: "Invalid registration setting."
      });
    }

    const config = await SystemConfig.findOneAndUpdate(
      {},
      { $set: updates },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    res.status(200).json({
      message: "System configuration updated successfully.",
      config
    });
  } catch (error) {
    res.status(400).json({
      message: "Unable to update system configuration.",
      error: error.message
    });
  }
};


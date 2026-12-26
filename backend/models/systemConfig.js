
const mongoose = require("mongoose");

const systemConfigSchema = new mongoose.Schema(
  {
    appName: {
      type: String,
      default: "Smart Wall Paint Visualizer",
      trim: true
    },

    maxImageSizeMB: {
      type: Number,
      default: 5,
      min: 1,
      max: 20
    },

    maintenanceMode: {
      type: Boolean,
      default: false
    },

    registrationEnabled: {
      type: Boolean,
      default: true
    },

    previewDisclaimer: {
      type: String,
      default: "Actual paint results may vary depending on lighting, screen calibration and wall texture."
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("SystemConfig", systemConfigSchema);

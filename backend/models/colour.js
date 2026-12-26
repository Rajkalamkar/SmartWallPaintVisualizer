
const mongoose = require("mongoose");

const colourSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    hexCode: {
      type: String,
      required: true,
      uppercase: true,
      match: /^#[0-9A-F]{6}$/
    },

    shade: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: "",
      trim: true
    },

    isActive: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Colour", colourSchema);

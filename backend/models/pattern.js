const mongoose = require("mongoose");

const patternSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true
    },

    description: {
      type: String,
      default: "",
      trim: true
    },

    category: {
      type: String,
      default: "Other",
      trim: true
    },

    textureImage: {
      type: String,
      default: ""
    },

    width: {
      type: Number,
      default: 100,
      min: 1
    },

    height: {
      type: Number,
      default: 100,
      min: 1
    },

    scale: {
      type: Number,
      default: 1,
      min: 0.1,
      max: 10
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

module.exports = mongoose.model("Pattern", patternSchema);
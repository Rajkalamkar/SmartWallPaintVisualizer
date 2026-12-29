const mongoose = require("mongoose");

const wallSchema = new mongoose.Schema(
  {
    points: {
      type: [
        {
          x: { type: Number, required: true },
          y: { type: Number, required: true }
        }
      ],
      default: []
    },

    selectionMode: {
      type: String,
      enum: ["polygon", "brush"],
      default: "polygon"
    },

    brushPoints: {
      type: [
        {
          x: { type: Number, required: true },
          y: { type: Number, required: true }
        }
      ],
      default: []
    },

    brushSize: {
      type: Number,
      default: 24,
      min: 1,
      max: 500
    },

    color: {
      type: String,
      required: true
    },

    opacity: {
      type: Number,
      required: true,
      min: 0,
      max: 100
    },

    patternId: {
      type: String,
      default: ""
    },

    patternName: {
      type: String,
      default: ""
    },

    textureImage: {
      type: String,
      default: ""
    },

    patternWidth: {
      type: Number,
      default: 100
    },

    patternHeight: {
      type: Number,
      default: 100
    },

    patternScale: {
      type: Number,
      default: 1
    }
  },
  { _id: false }
);

const designSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    name: {
      type: String,
      required: true,
      trim: true
    },

    originalImage: {
      type: String,
      required: true
    },

    paintedImage: {
      type: String,
      required: true
    },

    walls: {
      type: [wallSchema],
      default: []
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("Design", designSchema);


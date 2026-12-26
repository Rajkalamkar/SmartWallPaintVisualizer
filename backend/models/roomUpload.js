const mongoose = require("mongoose");

const roomUploadSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    mimeType: {
      type: String,
      enum: ["image/jpeg", "image/png", "image/webp"],
      required: true
    },

    sizeBytes: {
      type: Number,
      required: true,
      min: 1
    },

    uploadedAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("RoomUpload", roomUploadSchema);

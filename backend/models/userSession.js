const mongoose = require("mongoose");

const userSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },

    startedAt: {
      type: Date,
      default: Date.now,
      required: true
    },

    lastActivityAt: {
      type: Date,
      default: Date.now
    },

    endedAt: {
      type: Date,
      default: null
    },

    durationSeconds: {
      type: Number,
      default: 0,
      min: 0
    },

    status: {
      type: String,
      enum: ["active", "completed", "expired"],
      default: "active"
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("UserSession", userSessionSchema);
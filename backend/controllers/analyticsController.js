
const RoomUpload = require("../models/roomUpload");
const Feedback = require("../models/feedback");

// Record a successfully selected room photo
exports.recordRoomUpload = async (req, res) => {
  try {
    const { mimeType, sizeBytes } = req.body;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp"
    ];

    if (!allowedTypes.includes(mimeType)) {
      return res.status(400).json({
        message: "Only JPG, PNG and WEBP images are allowed"
      });
    }

    if (
      typeof sizeBytes !== "number" ||
      !Number.isFinite(sizeBytes) ||
      sizeBytes <= 0 ||
      sizeBytes > 10 * 1024 * 1024
    ) {
      return res.status(400).json({
        message: "Image size must be between 1 byte and 10 MB"
      });
    }

    // Store the complete MIME type (image/jpeg, image/png, image/webp)
    const upload = await RoomUpload.create({
      user: req.user.id,
      mimeType: mimeType,
      sizeBytes: sizeBytes,
      uploadedAt: new Date()
    });

    return res.status(201).json({
      message: "Room photo activity recorded",
      uploadId: upload._id
    });

  } catch (error) {
    console.error("Room Upload Tracking Error:", error);

    return res.status(500).json({
      message: "Unable to record room photo activity"
    });
  }
};

// Submit or update user feedback
exports.submitFeedback = async (req, res) => {
  try {
    const { rating, comment } = req.body;

    if (
      !Number.isInteger(rating) ||
      rating < 1 ||
      rating > 5
    ) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5"
      });
    }

    if (
      comment !== undefined &&
      typeof comment !== "string"
    ) {
      return res.status(400).json({
        message: "Comment must be text"
      });
    }

    const cleanComment = (comment || "").trim();

    if (cleanComment.length > 500) {
      return res.status(400).json({
        message: "Comment cannot exceed 500 characters"
      });
    }

    const feedback = await Feedback.findOneAndUpdate(
      { user: req.user.id },
      {
        user: req.user.id,
        rating,
        comment: cleanComment
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true
      }
    );

    return res.status(200).json({
      message: "Feedback submitted successfully",
      feedback
    });

  } catch (error) {
    console.error("Feedback Error:", error);

    return res.status(500).json({
      message: "Unable to submit feedback"
    });
  }
};

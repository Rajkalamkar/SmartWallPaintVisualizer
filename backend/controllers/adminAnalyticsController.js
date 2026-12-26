const User = require("../models/user");
const Design = require("../models/design");
const RoomUpload = require("../models/roomUpload");
const UserSession = require("../models/userSession");
const Feedback = require("../models/feedback");

exports.getAnalytics = async (req, res) => {
  try {
    const [
      totalUsers,
      totalDesigns,
      totalRoomUploads,
      sessionStats,
      feedbackStats,
      recentUploads,
      recentFeedback
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),

      Design.countDocuments(),

      RoomUpload.countDocuments(),

      UserSession.aggregate([
        {
          $match: {
            status: { $in: ["completed", "expired"] },
            durationSeconds: { $gte: 0 }
          }
        },
        {
          $group: {
            _id: null,
            averageDuration: { $avg: "$durationSeconds" },
            totalSessions: { $sum: 1 }
          }
        }
      ]),

      Feedback.aggregate([
        {
          $group: {
            _id: null,
            averageRating: { $avg: "$rating" },
            totalFeedback: { $sum: 1 }
          }
        }
      ]),

      RoomUpload.find()
        .populate("user", "name email")
        .sort({ uploadedAt: -1 })
        .limit(5),

      Feedback.find()
        .populate("user", "name email")
        .sort({ updatedAt: -1 })
        .limit(5)
    ]);

    const sessionData = sessionStats[0] || {};
    const feedbackData = feedbackStats[0] || {};

    res.status(200).json({
      statistics: {
        totalUsers,
        totalDesigns,
        totalRoomUploads,
        totalSessions: sessionData.totalSessions || 0,
        averageSessionDuration: Math.round(
          sessionData.averageDuration || 0
        ),
        averageFeedbackRating: Number(
          (feedbackData.averageRating || 0).toFixed(1)
        ),
        totalFeedback: feedbackData.totalFeedback || 0
      },
      recentUploads,
      recentFeedback
    });
  } catch (error) {
    console.error("Admin Analytics Error:", error);

    res.status(500).json({
      message: "Unable to load analytics",
      error: error.message
    });
  }
};
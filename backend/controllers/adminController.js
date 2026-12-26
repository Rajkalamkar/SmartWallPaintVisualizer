
const User = require("../models/user");
const Design = require("../models/design");

// Admin: View User Activity
exports.getUserActivity = async (req, res) => {
  try {
    const [
      totalUsers,
      totalAdmins,
      totalDesigns,
      recentUsers,
      recentDesigns
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),
      User.countDocuments({ role: "admin" }),
      Design.countDocuments(),
      User.find()
        .select("name email role createdAt")
        .sort({ createdAt: -1 })
        .limit(10),
      Design.find()
        .populate("user", "name email")
        .select("name user createdAt")
        .sort({ createdAt: -1 })
        .limit(10)
    ]);

    res.status(200).json({
      message: "User activity loaded successfully.",
      statistics: {
        totalUsers,
        totalAdmins,
        totalDesigns
      },
      recentUsers,
      recentDesigns
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to load user activity.",
      error: error.message
    });
  }
};

// Admin: View All Users' Saved Designs
exports.getAllSavedDesigns = async (req, res) => {
  try {
    const designs = await Design.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: designs.length,
      designs
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to load saved designs.",
      error: error.message
    });
  }
};

// Admin: Delete Any User's Saved Design
exports.deleteAnySavedDesign = async (req, res) => {
  try {
    const design = await Design.findByIdAndDelete(req.params.id);

    if (!design) {
      return res.status(404).json({
        message: "Saved design not found."
      });
    }

    res.status(200).json({
      message: "Saved design deleted successfully."
    });
  } catch (error) {
    res.status(400).json({
      message: "Unable to delete saved design.",
      error: error.message
    });
  }
};

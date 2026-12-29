const Pattern = require("../models/pattern");

// Get active patterns for normal users
exports.getActivePatterns = async (req, res) => {
  try {
    const patterns = await Pattern.find({ isActive: true })
      .sort({ createdAt: -1 });

    res.status(200).json({
      count: patterns.length,
      patterns
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch available patterns.",
      error: error.message
    });
  }
};

// Get all patterns (Admin)
exports.getPatterns = async (req, res) => {
  try {
    const patterns = await Pattern.find().sort({ createdAt: -1 });

    res.status(200).json({
      count: patterns.length,
      patterns
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch patterns.",
      error: error.message
    });
  }
};

// Add new pattern
exports.addPattern = async (req, res) => {
  try {
    const {
      name,
      description,
      category,
      textureImage,
      width,
      height,
      scale,
      isActive
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Pattern name is required."
      });
    }

    const pattern = await Pattern.create({
      name: name.trim(),
      description,
      category,
      textureImage,
      width,
      height,
      scale,
      isActive
    });

    res.status(201).json({
      message: "Pattern added successfully.",
      pattern
    });
  } catch (error) {
    res.status(400).json({
      message: "Unable to add pattern.",
      error: error.message
    });
  }
};

// Update pattern
exports.updatePattern = async (req, res) => {
  try {
    const allowedFields = [
      "name",
      "description",
      "category",
      "textureImage",
      "width",
      "height",
      "scale",
      "isActive"
    ];

    const updates = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    if (updates.name !== undefined) {
      if (typeof updates.name !== "string" || !updates.name.trim()) {
        return res.status(400).json({
          message: "Pattern name cannot be empty."
        });
      }

      updates.name = updates.name.trim();
    }

    const pattern = await Pattern.findByIdAndUpdate(
      req.params.id,
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!pattern) {
      return res.status(404).json({
        message: "Pattern not found."
      });
    }

    res.status(200).json({
      message: "Pattern updated successfully.",
      pattern
    });
  } catch (error) {
    res.status(400).json({
      message: "Unable to update pattern.",
      error: error.message
    });
  }
};

// Delete pattern
exports.deletePattern = async (req, res) => {
  try {
    const pattern = await Pattern.findByIdAndDelete(req.params.id);

    if (!pattern) {
      return res.status(404).json({
        message: "Pattern not found."
      });
    }

    res.status(200).json({
      message: "Pattern deleted successfully."
    });
  } catch (error) {
    res.status(400).json({
      message: "Unable to delete pattern.",
      error: error.message
    });
  }
};

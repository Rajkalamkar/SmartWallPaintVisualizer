
const Design = require("../models/design");

// Save a new design
const saveDesign = async (req, res) => {
  try {
    const { name, originalImage, paintedImage, walls } = req.body;

    if (!name || !originalImage || !paintedImage || !Array.isArray(walls)) {
      return res.status(400).json({
        message: "Please provide all design details."
      });
    }

    if (walls.length === 0) {
      return res.status(400).json({
        message: "Please select at least one wall."
      });
    }

    // Check image format and size
    const validImage = (image) =>
      typeof image === "string" &&
      /^data:image\/(png|jpeg|webp);base64,/.test(image);

    if (!validImage(originalImage) || !validImage(paintedImage)) {
      return res.status(400).json({
        message: "Only PNG, JPG or WEBP images are allowed."
      });
    }

    const imageSize = (image) =>
      Math.ceil((image.split(",")[1].length * 3) / 4);

    const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

    if (
      imageSize(originalImage) > MAX_IMAGE_SIZE ||
      imageSize(paintedImage) > MAX_IMAGE_SIZE
    ) {
      return res.status(413).json({
        message: "Each saved image must be 5 MB or smaller."
      });
    }

    const design = await Design.create({
      user: req.user.id,
      name: name.trim(),
      originalImage,
      paintedImage,
      walls
    });

    return res.status(201).json({
      message: "Design saved successfully!",
      design
    });

  } catch (error) {
    console.error("Save Design Error:", error.message);

    return res.status(500).json({
      message: "Failed to save design."
    });
  }
};

// Get designs of the logged-in user
const getSavedDesigns = async (req, res) => {
  try {
    const designs = await Design.find({
      user: req.user.id
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Saved designs fetched successfully!",
      designs
    });

  } catch (error) {
    console.error("Get Designs Error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch saved designs."
    });
  }
};

// Get one saved design
const getDesignById = async (req, res) => {
  try {
    const design = await Design.findOne({
      _id: req.params.id,
      user: req.user.id
    });

    if (!design) {
      return res.status(404).json({
        message: "Design not found."
      });
    }

    return res.status(200).json({
      message: "Design fetched successfully!",
      design
    });

  } catch (error) {
    return res.status(400).json({
      message: "Invalid design ID."
    });
  }
};

// Delete a saved design
const deleteDesign = async (req, res) => {
  try {
    const design = await Design.findOneAndDelete({
      _id: req.params.id,
      user: req.user.id
    });

    if (!design) {
      return res.status(404).json({
        message: "Design not found."
      });
    }

    return res.status(200).json({
      message: "Design deleted successfully!"
    });

  } catch (error) {
    return res.status(400).json({
      message: "Invalid design ID."
    });
  }
};

module.exports = {
  saveDesign,
  getSavedDesigns,
  getDesignById,
  deleteDesign
};

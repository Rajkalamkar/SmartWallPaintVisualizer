
const Colour = require("../models/colour");

// Add New Colour (Admin)
const addColour = async (req, res) => {
  try {
    const { name, hexCode, shade, description } = req.body;

    if (!name || !hexCode || !shade) {
      return res.status(400).json({
        message: "Name, hex code and shade are required"
      });
    }

    const normalizedHex = hexCode.trim().toUpperCase();

    if (!/^#[0-9A-F]{6}$/.test(normalizedHex)) {
      return res.status(400).json({
        message: "Invalid hex colour code"
      });
    }

    const colour = await Colour.create({
      name: name.trim(),
      hexCode: normalizedHex,
      shade: shade.trim(),
      description: description || ""
    });

    res.status(201).json({
      message: "Colour added successfully",
      colour
    });

  } catch (error) {
    console.error("Add Colour Error:", error.message);
    res.status(500).json({
      message: "Failed to add colour"
    });
  }
};

// Get All Active Colours (Users)
const getColours = async (req, res) => {
  try {
    const colours = await Colour.find({
      isActive: true
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: colours.length,
      colours
    });

  } catch (error) {
    console.error("Get Colours Error:", error.message);
    res.status(500).json({
      message: "Failed to fetch colours"
    });
  }
};

// Update Colour (Admin)
const updateColour = async (req, res) => {
  try {
    const { name, hexCode, shade, description, isActive } = req.body;

    const updates = {};

    if (name !== undefined) updates.name = name.trim();
    if (shade !== undefined) updates.shade = shade.trim();
    if (description !== undefined) updates.description = description;
    if (isActive !== undefined) updates.isActive = isActive;

    if (hexCode !== undefined) {
      const normalizedHex = hexCode.trim().toUpperCase();

      if (!/^#[0-9A-F]{6}$/.test(normalizedHex)) {
        return res.status(400).json({
          message: "Invalid hex colour code"
        });
      }

      updates.hexCode = normalizedHex;
    }

    const colour = await Colour.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!colour) {
      return res.status(404).json({
        message: "Colour not found"
      });
    }

    res.status(200).json({
      message: "Colour updated successfully",
      colour
    });

  } catch (error) {
    console.error("Update Colour Error:", error.message);
    res.status(500).json({
      message: "Failed to update colour"
    });
  }
};

// Delete Colour (Admin)
const deleteColour = async (req, res) => {
  try {
    const colour = await Colour.findByIdAndDelete(req.params.id);

    if (!colour) {
      return res.status(404).json({
        message: "Colour not found"
      });
    }

    res.status(200).json({
      message: "Colour deleted successfully"
    });

  } catch (error) {
    console.error("Delete Colour Error:", error.message);
    res.status(500).json({
      message: "Failed to delete colour"
    });
  }
};

module.exports = {
  addColour,
  getColours,
  updateColour,
  deleteColour
};

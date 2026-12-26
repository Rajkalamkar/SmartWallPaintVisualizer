
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  saveDesign,
  getSavedDesigns,
  getDesignById,
  deleteDesign
} = require("../controllers/designController");

// Save a new design
router.post("/", authMiddleware, saveDesign);

// Get all saved designs
router.get("/", authMiddleware, getSavedDesigns);

// Get one design by ID
router.get("/:id", authMiddleware, getDesignById);

// Delete a saved design
router.delete("/:id", authMiddleware, deleteDesign);

module.exports = router;

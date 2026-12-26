
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
  addColour,
  getColours,
  updateColour,
  deleteColour
} = require("../controllers/colourController");

// Public: Get available colours
router.get("/", getColours);

// Admin only: Add colour
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  addColour
);

// Admin only: Update colour
router.put(
  "/:id",
  authMiddleware,
  adminMiddleware,
  updateColour
);

// Admin only: Delete colour
router.delete(
  "/:id",
  authMiddleware,
  adminMiddleware,
  deleteColour
);

module.exports = router;

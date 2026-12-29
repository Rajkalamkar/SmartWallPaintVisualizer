
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

const {
  getPatterns,
  addPattern,
  updatePattern,
  deletePattern
} = require("../controllers/patterncontroller");

const {
  getUserActivity,
  getAllSavedDesigns,
  deleteAnySavedDesign
} = require("../controllers/adminController");

const {
  getSystemConfig,
  updateSystemConfig
} = require("../controllers/systemConfigController");

// Protect all Admin APIs
router.use(authMiddleware, adminMiddleware);

// Admin Dashboard
router.get("/dashboard", (req, res) => {
  res.status(200).json({
    message: "Welcome to Admin Dashboard",
    admin: req.user
  });
});

// Design Library Management
router.get("/patterns", getPatterns);
router.post("/patterns", addPattern);
router.put("/patterns/:id", updatePattern);
router.delete("/patterns/:id", deletePattern);

// User Activity
router.get("/user-activity", getUserActivity);

// Saved Designs Management
router.get("/saved-designs", getAllSavedDesigns);
router.delete("/saved-designs/:id", deleteAnySavedDesign);

// System Configuration
router.get("/settings", getSystemConfig);
router.put("/settings", updateSystemConfig);

module.exports = router;

const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  startSession,
  updateSessionActivity,
  endSession
} = require("../controllers/sessionController");

router.use(authMiddleware);

router.post("/start", startSession);
router.post("/heartbeat", updateSessionActivity);
router.post("/end", endSession);

module.exports = router;
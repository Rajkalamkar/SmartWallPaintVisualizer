const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  recordRoomUpload,
  submitFeedback
} = require("../controllers/analyticsController");

router.use(authMiddleware);

router.post("/upload-event", recordRoomUpload);
router.post("/feedback", submitFeedback);

module.exports = router;
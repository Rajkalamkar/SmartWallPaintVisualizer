const express = require("express");
const router = express.Router();

const { getActivePatterns } = require("../controllers/patternController");

router.get("/", getActivePatterns);

module.exports = router;

const express = require("express");
const router = express.Router();

const { getActivePatterns } = require("../controllers/patterncontroller");

router.get("/", getActivePatterns);

module.exports = router;

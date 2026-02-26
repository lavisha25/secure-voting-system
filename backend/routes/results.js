const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { getResults } = require("../controllers/resultController");

// GET /api/results/:electionId
router.get("/:electionId", auth, getResults);

module.exports = router;

const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const { recordVote, getVoteStatus, getMyVotes } = require("../controllers/voteController");

// POST /api/votes/record
router.post("/record", auth, recordVote);

// GET /api/votes/status/:electionId
router.get("/status/:electionId", auth, getVoteStatus);

// GET /api/votes/my-votes
router.get("/my-votes", auth, getMyVotes);

module.exports = router;

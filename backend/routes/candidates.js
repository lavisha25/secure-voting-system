const express = require("express");
const router = express.Router({ mergeParams: true });
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const validate = require("../middleware/validate");
const {
    addCandidate,
    getCandidates,
    removeCandidate,
    candidateValidation,
} = require("../controllers/candidateController");

// GET /api/elections/:electionId/candidates
router.get("/:electionId/candidates", auth, getCandidates);

// POST /api/elections/:electionId/candidates (Admin only)
router.post(
    "/:electionId/candidates",
    auth,
    roleCheck("ADMIN"),
    candidateValidation,
    validate,
    addCandidate
);

// DELETE /api/elections/:electionId/candidates/:candidateId (Admin only)
router.delete(
    "/:electionId/candidates/:candidateId",
    auth,
    roleCheck("ADMIN"),
    removeCandidate
);

module.exports = router;

const express = require("express");
const router = express.Router();
const auth = require("../middleware/auth");
const roleCheck = require("../middleware/roleCheck");
const validate = require("../middleware/validate");
const {
    createElection,
    getElections,
    getElection,
    updateElection,
    publishElection,
    endElection,
    deleteElection,
    electionValidation,
} = require("../controllers/electionController");

// GET /api/elections
router.get("/", auth, getElections);

// GET /api/elections/:id
router.get("/:id", auth, getElection);

// POST /api/elections (Admin only)
router.post(
    "/",
    auth,
    roleCheck("ADMIN"),
    electionValidation,
    validate,
    createElection
);

// PUT /api/elections/:id (Admin only)
router.put("/:id", auth, roleCheck("ADMIN"), updateElection);

// PUT /api/elections/:id/publish (Admin only)
router.put("/:id/publish", auth, roleCheck("ADMIN"), publishElection);

// PUT /api/elections/:id/end (Admin only)
router.put("/:id/end", auth, roleCheck("ADMIN"), endElection);

// DELETE /api/elections/:id (Admin only)
router.delete("/:id", auth, roleCheck("ADMIN"), deleteElection);

module.exports = router;

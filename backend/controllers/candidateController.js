const Candidate = require("../models/Candidate");
const Election = require("../models/Election");
const { body } = require("express-validator");

/**
 * Validation rules for candidate operations.
 */
const candidateValidation = [
    body("name").trim().notEmpty().withMessage("Candidate name is required"),
    body("party").optional().trim(),
    body("description").optional().trim(),
];

/**
 * @route   POST /api/elections/:electionId/candidates
 * @desc    Add a candidate to an election
 * @access  Admin only
 */
const addCandidate = async (req, res) => {
    try {
        const { electionId } = req.params;
        const { name, party, description, image } = req.body;

        const election = await Election.findById(electionId);
        if (!election) {
            return res.status(404).json({
                success: false,
                message: "Election not found",
            });
        }

        if (election.status !== "draft") {
            return res.status(400).json({
                success: false,
                message: "Can only add candidates to draft elections",
            });
        }

        const candidate = await Candidate.create({
            name,
            party: party || "Independent",
            description: description || "",
            image: image || null,
            election: electionId,
        });

        // Add candidate to election's candidates array
        election.candidates.push(candidate._id);
        await election.save();

        res.status(201).json({
            success: true,
            message: "Candidate added successfully",
            data: candidate,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to add candidate",
            error: error.message,
        });
    }
};

/**
 * @route   GET /api/elections/:electionId/candidates
 * @desc    Get all candidates for an election
 * @access  Private
 */
const getCandidates = async (req, res) => {
    try {
        const candidates = await Candidate.find({
            election: req.params.electionId,
        }).sort({ name: 1 });

        res.json({
            success: true,
            count: candidates.length,
            data: candidates,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch candidates",
            error: error.message,
        });
    }
};

/**
 * @route   DELETE /api/elections/:electionId/candidates/:candidateId
 * @desc    Remove a candidate from an election
 * @access  Admin only
 */
const removeCandidate = async (req, res) => {
    try {
        const { electionId, candidateId } = req.params;

        const election = await Election.findById(electionId);
        if (!election) {
            return res.status(404).json({
                success: false,
                message: "Election not found",
            });
        }

        if (election.status !== "draft") {
            return res.status(400).json({
                success: false,
                message: "Can only remove candidates from draft elections",
            });
        }

        await Candidate.findByIdAndDelete(candidateId);

        // Remove from election's candidates array
        election.candidates = election.candidates.filter(
            (c) => c.toString() !== candidateId
        );
        await election.save();

        res.json({
            success: true,
            message: "Candidate removed successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to remove candidate",
            error: error.message,
        });
    }
};

module.exports = {
    addCandidate,
    getCandidates,
    removeCandidate,
    candidateValidation,
};

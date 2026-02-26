const Election = require("../models/Election");
const Candidate = require("../models/Candidate");
const { body } = require("express-validator");

/**
 * Validation rules for election creation.
 */
const electionValidation = [
    body("title").trim().notEmpty().withMessage("Title is required"),
    body("description").trim().notEmpty().withMessage("Description is required"),
    body("startTime").isISO8601().withMessage("Valid start time is required"),
    body("endTime").isISO8601().withMessage("Valid end time is required"),
];

/**
 * @route   POST /api/elections
 * @desc    Create a new election
 * @access  Admin only
 */
const createElection = async (req, res) => {
    try {
        const { title, description, startTime, endTime } = req.body;

        if (new Date(endTime) <= new Date(startTime)) {
            return res.status(400).json({
                success: false,
                message: "End time must be after start time",
            });
        }

        const election = await Election.create({
            title,
            description,
            startTime: new Date(startTime),
            endTime: new Date(endTime),
            createdBy: req.user._id,
            status: "draft",
        });

        res.status(201).json({
            success: true,
            message: "Election created successfully",
            data: election,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to create election",
            error: error.message,
        });
    }
};

/**
 * @route   GET /api/elections
 * @desc    Get all elections
 * @access  Private
 */
const getElections = async (req, res) => {
    try {
        const { status } = req.query;
        const filter = {};
        if (status) filter.status = status;

        const elections = await Election.find(filter)
            .populate("candidates")
            .populate("createdBy", "name email")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            count: elections.length,
            data: elections,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch elections",
            error: error.message,
        });
    }
};

/**
 * @route   GET /api/elections/:id
 * @desc    Get single election by ID
 * @access  Private
 */
const getElection = async (req, res) => {
    try {
        const election = await Election.findById(req.params.id)
            .populate("candidates")
            .populate("createdBy", "name email");

        if (!election) {
            return res.status(404).json({
                success: false,
                message: "Election not found",
            });
        }

        res.json({
            success: true,
            data: election,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch election",
            error: error.message,
        });
    }
};

/**
 * @route   PUT /api/elections/:id
 * @desc    Update an election
 * @access  Admin only
 */
const updateElection = async (req, res) => {
    try {
        const election = await Election.findById(req.params.id);

        if (!election) {
            return res.status(404).json({
                success: false,
                message: "Election not found",
            });
        }

        if (election.status === "active") {
            return res.status(400).json({
                success: false,
                message: "Cannot update an active election",
            });
        }

        const updated = await Election.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        }).populate("candidates");

        res.json({
            success: true,
            message: "Election updated successfully",
            data: updated,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to update election",
            error: error.message,
        });
    }
};

/**
 * @route   PUT /api/elections/:id/publish
 * @desc    Publish election (set to active)
 * @access  Admin only
 */
const publishElection = async (req, res) => {
    try {
        const election = await Election.findById(req.params.id).populate(
            "candidates"
        );

        if (!election) {
            return res.status(404).json({
                success: false,
                message: "Election not found",
            });
        }

        if (election.candidates.length < 2) {
            return res.status(400).json({
                success: false,
                message: "Election needs at least 2 candidates",
            });
        }

        // Store the on-chain ID (sent from frontend after blockchain tx)
        const { onChainId } = req.body;
        if (onChainId !== undefined) {
            election.onChainId = onChainId;
        }

        election.status = "active";
        await election.save();

        res.json({
            success: true,
            message: "Election published successfully",
            data: election,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to publish election",
            error: error.message,
        });
    }
};

/**
 * @route   PUT /api/elections/:id/end
 * @desc    End an active election
 * @access  Admin only
 */
const endElection = async (req, res) => {
    try {
        const election = await Election.findById(req.params.id);

        if (!election) {
            return res.status(404).json({
                success: false,
                message: "Election not found",
            });
        }

        if (election.status !== "active") {
            return res.status(400).json({
                success: false,
                message: "Only active elections can be ended",
            });
        }

        election.status = "ended";
        await election.save();

        res.json({
            success: true,
            message: "Election ended successfully",
            data: election,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to end election",
            error: error.message,
        });
    }
};

/**
 * @route   DELETE /api/elections/:id
 * @desc    Delete an election (draft only)
 * @access  Admin only
 */
const deleteElection = async (req, res) => {
    try {
        const election = await Election.findById(req.params.id);

        if (!election) {
            return res.status(404).json({
                success: false,
                message: "Election not found",
            });
        }

        if (election.status !== "draft") {
            return res.status(400).json({
                success: false,
                message: "Only draft elections can be deleted",
            });
        }

        // Delete associated candidates
        await Candidate.deleteMany({ election: election._id });
        await Election.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: "Election deleted successfully",
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to delete election",
            error: error.message,
        });
    }
};

module.exports = {
    createElection,
    getElections,
    getElection,
    updateElection,
    publishElection,
    endElection,
    deleteElection,
    electionValidation,
};

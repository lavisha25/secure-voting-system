const User = require("../models/User");
const Election = require("../models/Election");

/**
 * @route   POST /api/votes/record
 * @desc    Record that a user has voted (after blockchain tx confirmed)
 * @access  Private (VOTER)
 */
const recordVote = async (req, res) => {
    try {
        const { electionId, txHash } = req.body;

        if (!electionId || !txHash) {
            return res.status(400).json({
                success: false,
                message: "Election ID and transaction hash are required",
            });
        }

        // Check election exists and is active
        const election = await Election.findById(electionId);
        if (!election) {
            return res.status(404).json({
                success: false,
                message: "Election not found",
            });
        }

        if (election.status !== "active") {
            return res.status(400).json({
                success: false,
                message: "Election is not currently active",
            });
        }

        // Check if already voted
        if (req.user.votedElections.includes(electionId)) {
            return res.status(400).json({
                success: false,
                message: "You have already voted in this election",
            });
        }

        // Record vote participation
        req.user.votedElections.push(electionId);
        await req.user.save();

        // Increment total votes counter
        election.totalVotes += 1;
        await election.save();

        res.json({
            success: true,
            message: "Vote recorded successfully",
            data: {
                electionId,
                txHash,
                votedAt: new Date(),
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to record vote",
            error: error.message,
        });
    }
};

/**
 * @route   GET /api/votes/status/:electionId
 * @desc    Check if current user has voted in an election
 * @access  Private
 */
const getVoteStatus = async (req, res) => {
    try {
        const { electionId } = req.params;
        const hasVoted = req.user.votedElections.includes(electionId);

        res.json({
            success: true,
            data: {
                electionId,
                hasVoted,
                walletAddress: req.user.walletAddress,
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to check vote status",
            error: error.message,
        });
    }
};

/**
 * @route   GET /api/votes/my-votes
 * @desc    Get all elections the current user has voted in
 * @access  Private
 */
const getMyVotes = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).populate({
            path: "votedElections",
            select: "title status startTime endTime totalVotes",
        });

        res.json({
            success: true,
            count: user.votedElections.length,
            data: user.votedElections,
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to fetch voting history",
            error: error.message,
        });
    }
};

module.exports = {
    recordVote,
    getVoteStatus,
    getMyVotes,
};

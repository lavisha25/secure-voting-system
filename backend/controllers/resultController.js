const { getContract } = require("../utils/web3");
const Election = require("../models/Election");
const Candidate = require("../models/Candidate");
const crypto = require("crypto");

/**
 * @route   GET /api/results/:electionId
 * @desc    Calculate results by reading blockchain events
 * @access  Private
 */
const getResults = async (req, res) => {
    try {
        const { electionId } = req.params;

        // Get election from DB
        const election = await Election.findById(electionId).populate("candidates");
        if (!election) {
            return res.status(404).json({
                success: false,
                message: "Election not found",
            });
        }

        if (election.status === "draft") {
            return res.status(400).json({
                success: false,
                message: "Election has not started yet",
            });
        }

        // If no on-chain ID, return empty results
        if (election.onChainId === null || election.onChainId === undefined) {
            return res.json({
                success: true,
                data: {
                    election: {
                        id: election._id,
                        title: election.title,
                        status: election.status,
                        totalVotes: 0,
                    },
                    candidates: election.candidates.map((c) => ({
                        id: c._id,
                        name: c.name,
                        party: c.party,
                        votes: 0,
                        percentage: 0,
                    })),
                },
            });
        }

        // Read VoteCast events from blockchain
        const contract = getContract();
        let voteCastEvents = [];

        try {
            const filter = contract.filters.VoteCast(
                BigInt(election.onChainId)
            );
            voteCastEvents = await contract.queryFilter(filter);
        } catch (err) {
            console.error("Error reading blockchain events:", err.message);
        }

        // Build hash → candidate mapping
        const candidateVotes = {};
        election.candidates.forEach((c) => {
            candidateVotes[c._id.toString()] = {
                id: c._id,
                name: c.name,
                party: c.party,
                votes: 0,
                percentage: 0,
            };
        });

        // For each voter event, try to match the hash to a candidate
        const totalVotes = voteCastEvents.length;

        for (const event of voteCastEvents) {
            const eventHash = event.args.hashedVote;
            const voterAddress = event.args.voter;

            // Try to match hash to each candidate
            for (const candidate of election.candidates) {
                const expectedHash =
                    "0x" +
                    crypto
                        .createHash("sha256")
                        .update(
                            `${election.onChainId}-${candidate._id.toString()}-${voterAddress.toLowerCase()}`
                        )
                        .digest("hex");

                // Keccak256 hash comparison (matching frontend's hashing approach)
                if (eventHash.toLowerCase() === expectedHash.toLowerCase()) {
                    candidateVotes[candidate._id.toString()].votes += 1;
                    break;
                }
            }
        }

        // Calculate percentages
        Object.values(candidateVotes).forEach((c) => {
            c.percentage = totalVotes > 0 ? ((c.votes / totalVotes) * 100).toFixed(2) : 0;
        });

        res.json({
            success: true,
            data: {
                election: {
                    id: election._id,
                    title: election.title,
                    status: election.status,
                    totalVotes,
                    startTime: election.startTime,
                    endTime: election.endTime,
                },
                candidates: Object.values(candidateVotes).sort(
                    (a, b) => b.votes - a.votes
                ),
            },
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: "Failed to calculate results",
            error: error.message,
        });
    }
};

module.exports = {
    getResults,
};

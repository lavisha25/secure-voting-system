import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../services/api";
import { useWeb3 } from "../context/Web3Context";
import { generateVoteHash, formatAddress } from "../utils/helpers";
import toast from "react-hot-toast";
import {
    HiCheckCircle,
    HiShieldCheck,
    HiCube,
    HiArrowLeft,
    HiExternalLink,
} from "react-icons/hi";

export default function Voting() {
    const { electionId } = useParams();
    const navigate = useNavigate();
    const { account, connectWallet, castVote } = useWeb3();

    const [election, setElection] = useState(null);
    const [candidates, setCandidates] = useState([]);
    const [selected, setSelected] = useState(null);
    const [voted, setVoted] = useState(false);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [txHash, setTxHash] = useState(null);
    const [step, setStep] = useState("select"); // select | confirm | success

    useEffect(() => {
        fetchElectionData();
    }, [electionId]);

    const fetchElectionData = async () => {
        try {
            const [electionRes, candidatesRes, voteStatusRes] = await Promise.all([
                api.get(`/elections/${electionId}`),
                api.get(`/elections/${electionId}/candidates`),
                api.get(`/votes/status/${electionId}`),
            ]);
            setElection(electionRes.data.data);
            setCandidates(candidatesRes.data.data);
            setVoted(voteStatusRes.data.data.hasVoted);
        } catch (error) {
            toast.error("Failed to load election data");
        } finally {
            setLoading(false);
        }
    };

    const handleVote = async () => {
        if (!selected) {
            toast.error("Please select a candidate");
            return;
        }
        if (!account) {
            toast.error("Please connect your wallet first");
            await connectWallet();
            return;
        }
        if (!election.onChainId && election.onChainId !== 0) {
            toast.error("This election is not yet deployed on-chain");
            return;
        }

        setSubmitting(true);
        try {
            // Step 1: Generate SHA-256 hash
            const hashedVote = await generateVoteHash(
                election.onChainId,
                selected,
                account
            );

            // Step 2: Cast vote on blockchain via MetaMask
            const receipt = await castVote(election.onChainId, hashedVote);

            // Step 3: Record vote in backend
            await api.post("/votes/record", {
                electionId,
                txHash: receipt.hash,
            });

            setTxHash(receipt.hash);
            setVoted(true);
            setStep("success");
            toast.success("Vote cast successfully! 🎉");
        } catch (error) {
            console.error("Vote error:", error);
            if (error.message?.includes("AlreadyVoted")) {
                toast.error("You have already voted in this election");
                setVoted(true);
            } else {
                toast.error("Failed to cast vote. Please try again.");
            }
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (voted && step !== "success") {
        return (
            <div className="max-w-2xl mx-auto px-4 py-16 text-center">
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="glass-card p-10"
                >
                    <HiCheckCircle className="w-20 h-20 mx-auto text-green-500 mb-4" />
                    <h2 className="text-2xl font-display font-bold mb-2">
                        Already Voted
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 mb-6">
                        You have already cast your vote in this election
                    </p>
                    <Link
                        to={`/results/${electionId}`}
                        className="btn-primary inline-flex items-center gap-2"
                    >
                        View Results
                        <HiExternalLink className="w-5 h-5" />
                    </Link>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
            {/* Back button */}
            <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-500 mb-6 transition-colors"
            >
                <HiArrowLeft className="w-4 h-4" />
                Back to Dashboard
            </Link>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h1 className="text-3xl font-display font-bold mb-2">
                    {election?.title}
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mb-8">
                    {election?.description}
                </p>

                <AnimatePresence mode="wait">
                    {/* Step: Select Candidate */}
                    {step === "select" && (
                        <motion.div
                            key="select"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <h2 className="text-lg font-semibold mb-4">
                                Select a Candidate
                            </h2>
                            <div className="space-y-3 mb-6">
                                {candidates.map((candidate) => (
                                    <motion.button
                                        key={candidate._id}
                                        whileHover={{ scale: 1.01 }}
                                        whileTap={{ scale: 0.99 }}
                                        onClick={() => setSelected(candidate._id)}
                                        className={`w-full p-5 rounded-2xl border-2 text-left transition-all duration-200
                      ${selected === candidate._id
                                                ? "border-primary-500 bg-primary-50 dark:bg-primary-900/20 shadow-lg shadow-primary-500/10"
                                                : "border-gray-200 dark:border-dark-400 hover:border-gray-300 dark:hover:border-dark-300"
                                            }`}
                                    >
                                        <div className="flex items-center gap-4">
                                            <div
                                                className={`w-12 h-12 rounded-xl flex items-center justify-center font-bold text-lg
                          ${selected === candidate._id
                                                        ? "gradient-primary text-white"
                                                        : "bg-gray-100 dark:bg-dark-600 text-gray-400"
                                                    }`}
                                            >
                                                {candidate.name.charAt(0)}
                                            </div>
                                            <div className="flex-1">
                                                <h3 className="font-semibold">{candidate.name}</h3>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    {candidate.party}
                                                </p>
                                                {candidate.description && (
                                                    <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                                        {candidate.description}
                                                    </p>
                                                )}
                                            </div>
                                            {selected === candidate._id && (
                                                <HiCheckCircle className="w-6 h-6 text-primary-500 shrink-0" />
                                            )}
                                        </div>
                                    </motion.button>
                                ))}
                            </div>

                            {!account && (
                                <div className="mb-4 p-4 rounded-xl bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
                                    <p className="text-sm text-yellow-800 dark:text-yellow-200">
                                        ⚠️ Connect your MetaMask wallet to cast your vote
                                    </p>
                                    <button
                                        onClick={connectWallet}
                                        className="btn-primary !py-2 !px-4 text-sm mt-2"
                                    >
                                        Connect Wallet
                                    </button>
                                </div>
                            )}

                            <button
                                onClick={() => {
                                    if (!selected) {
                                        toast.error("Please select a candidate");
                                        return;
                                    }
                                    setStep("confirm");
                                }}
                                disabled={!selected}
                                className="btn-primary w-full flex items-center justify-center gap-2"
                            >
                                Continue to Confirm
                                <HiArrowLeft className="w-5 h-5 rotate-180" />
                            </button>
                        </motion.div>
                    )}

                    {/* Step: Confirm Vote */}
                    {step === "confirm" && (
                        <motion.div
                            key="confirm"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <div className="glass-card p-6 sm:p-8 mb-6">
                                <div className="text-center mb-6">
                                    <HiShieldCheck className="w-16 h-16 mx-auto text-primary-500 mb-3" />
                                    <h2 className="text-xl font-display font-bold">
                                        Confirm Your Vote
                                    </h2>
                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                        This action will create a blockchain transaction
                                    </p>
                                </div>

                                <div className="space-y-4 p-4 rounded-xl bg-gray-50 dark:bg-dark-600">
                                    <div>
                                        <span className="text-sm text-gray-500">Election:</span>
                                        <p className="font-medium">{election?.title}</p>
                                    </div>
                                    <div>
                                        <span className="text-sm text-gray-500">Candidate:</span>
                                        <p className="font-medium">
                                            {candidates.find((c) => c._id === selected)?.name}
                                        </p>
                                    </div>
                                    <div>
                                        <span className="text-sm text-gray-500">Wallet:</span>
                                        <p className="font-mono text-sm">
                                            {account ? formatAddress(account) : "Not connected"}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 p-3 rounded-lg bg-primary-50 dark:bg-primary-900/20 text-xs text-primary-700 dark:text-primary-300">
                                    🔒 Your vote will be SHA-256 hashed and stored on the
                                    Ethereum blockchain. No personal data is stored on-chain.
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setStep("select")}
                                    className="btn-secondary flex-1"
                                >
                                    Go Back
                                </button>
                                <button
                                    onClick={handleVote}
                                    disabled={submitting}
                                    className="btn-primary flex-1 flex items-center justify-center gap-2"
                                >
                                    {submitting ? (
                                        <>
                                            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Signing...
                                        </>
                                    ) : (
                                        <>
                                            <HiCube className="w-5 h-5" />
                                            Cast Vote
                                        </>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* Step: Success */}
                    {step === "success" && (
                        <motion.div
                            key="success"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="text-center glass-card p-10"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: "spring", delay: 0.2 }}
                            >
                                <HiCheckCircle className="w-24 h-24 mx-auto text-green-500 mb-4" />
                            </motion.div>
                            <h2 className="text-2xl font-display font-bold mb-2">
                                Vote Cast Successfully! 🎉
                            </h2>
                            <p className="text-gray-500 dark:text-gray-400 mb-6">
                                Your vote has been recorded on the blockchain
                            </p>

                            {txHash && (
                                <div className="mb-6 p-3 rounded-xl bg-gray-50 dark:bg-dark-600">
                                    <p className="text-xs text-gray-500 mb-1">Transaction Hash</p>
                                    <p className="font-mono text-xs break-all">{txHash}</p>
                                </div>
                            )}

                            <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                <Link
                                    to={`/results/${electionId}`}
                                    className="btn-primary flex items-center justify-center gap-2"
                                >
                                    View Results
                                    <HiExternalLink className="w-5 h-5" />
                                </Link>
                                <Link to="/dashboard" className="btn-secondary">
                                    Back to Dashboard
                                </Link>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>
        </div>
    );
}

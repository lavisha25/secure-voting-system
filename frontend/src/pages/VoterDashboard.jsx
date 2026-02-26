import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useWeb3 } from "../context/Web3Context";
import { formatDate, getStatusColor } from "../utils/helpers";
import toast from "react-hot-toast";
import {
    HiCheckCircle,
    HiClock,
    HiUsers,
    HiChartBar,
    HiArrowRight,
    HiExternalLink,
} from "react-icons/hi";

export default function VoterDashboard() {
    const { user } = useAuth();
    const { account, connectWallet } = useWeb3();
    const [elections, setElections] = useState([]);
    const [myVotes, setMyVotes] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [electionsRes, votesRes] = await Promise.all([
                api.get("/elections?status=active"),
                api.get("/votes/my-votes"),
            ]);
            setElections(electionsRes.data.data);
            setMyVotes(votesRes.data.data.map((v) => v._id));
        } catch (error) {
            toast.error("Failed to load dashboard data");
        } finally {
            setLoading(false);
        }
    };

    const hasVoted = (electionId) => myVotes.includes(electionId);

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
            >
                <h1 className="text-3xl font-display font-bold">
                    Welcome, {user?.name} 👋
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                    Cast your vote in active elections securely on the blockchain
                </p>
            </motion.div>

            {/* Wallet Connection Banner */}
            {!account && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8 p-5 rounded-2xl bg-gradient-to-r from-primary-500/10 to-accent-500/10 border border-primary-200/30 dark:border-primary-700/30"
                >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <h3 className="font-semibold text-lg">Connect Your Wallet</h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                Link your MetaMask wallet to cast votes on the blockchain
                            </p>
                        </div>
                        <button
                            onClick={connectWallet}
                            className="btn-primary flex items-center gap-2"
                        >
                            <HiExternalLink className="w-5 h-5" />
                            Connect MetaMask
                        </button>
                    </div>
                </motion.div>
            )}

            {/* Stats */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
                {[
                    {
                        label: "Active Elections",
                        value: elections.length,
                        icon: HiChartBar,
                        color: "from-green-500 to-emerald-500",
                    },
                    {
                        label: "Votes Cast",
                        value: myVotes.length,
                        icon: HiCheckCircle,
                        color: "from-primary-500 to-primary-600",
                    },
                    {
                        label: "Pending",
                        value: elections.filter((e) => !hasVoted(e._id)).length,
                        icon: HiClock,
                        color: "from-orange-500 to-amber-500",
                    },
                ].map((stat, i) => (
                    <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="glass-card p-5"
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                    {stat.label}
                                </p>
                                <p className="text-3xl font-display font-bold mt-1">
                                    {stat.value}
                                </p>
                            </div>
                            <div
                                className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center`}
                            >
                                <stat.icon className="w-6 h-6 text-white" />
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Active Elections */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
            >
                <h2 className="text-xl font-semibold mb-4">Active Elections</h2>
                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : elections.length === 0 ? (
                    <div className="glass-card p-12 text-center">
                        <HiChartBar className="w-16 h-16 mx-auto text-gray-300 dark:text-dark-300 mb-4" />
                        <h3 className="text-xl font-semibold mb-2">No Active Elections</h3>
                        <p className="text-gray-500 dark:text-gray-400">
                            Check back later for upcoming elections
                        </p>
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {elections.map((election, i) => (
                            <motion.div
                                key={election._id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 * i }}
                                className="glass-card p-5 card-hover flex flex-col"
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <h3 className="text-lg font-semibold line-clamp-2">
                                        {election.title}
                                    </h3>
                                    <span
                                        className={`px-3 py-0.5 rounded-full text-xs font-medium text-white shrink-0 ml-2 ${getStatusColor(
                                            election.status
                                        )}`}
                                    >
                                        {election.status.toUpperCase()}
                                    </span>
                                </div>

                                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4">
                                    {election.description}
                                </p>

                                <div className="space-y-2 text-xs text-gray-500 dark:text-gray-400 mb-4">
                                    <div className="flex items-center gap-1">
                                        <HiClock className="w-3.5 h-3.5" />
                                        Ends: {formatDate(election.endTime)}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <HiUsers className="w-3.5 h-3.5" />
                                        {election.candidates?.length || 0} candidates
                                    </div>
                                </div>

                                <div className="mt-auto">
                                    {hasVoted(election._id) ? (
                                        <div className="flex items-center gap-2">
                                            <span className="flex items-center gap-2 text-sm font-medium text-green-600 dark:text-green-400">
                                                <HiCheckCircle className="w-5 h-5" />
                                                Vote Cast
                                            </span>
                                            <Link
                                                to={`/results/${election._id}`}
                                                className="btn-secondary !py-2 !px-4 text-xs ml-auto"
                                            >
                                                Results
                                            </Link>
                                        </div>
                                    ) : (
                                        <Link
                                            to={`/vote/${election._id}`}
                                            className="btn-primary w-full text-center flex items-center justify-center gap-2 !py-2.5"
                                        >
                                            Cast Vote
                                            <HiArrowRight className="w-4 h-4" />
                                        </Link>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>
        </div>
    );
}

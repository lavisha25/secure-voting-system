import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../services/api";
import { formatDate, getStatusColor } from "../utils/helpers";
import toast from "react-hot-toast";
import {
    HiPlus,
    HiUsers,
    HiChartBar,
    HiClock,
    HiCheckCircle,
    HiPlay,
    HiStop,
    HiTrash,
    HiEye,
} from "react-icons/hi";

export default function AdminDashboard() {
    const [elections, setElections] = useState([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0, active: 0, ended: 0, draft: 0 });

    useEffect(() => {
        fetchElections();
    }, []);

    const fetchElections = async () => {
        try {
            const res = await api.get("/elections");
            const data = res.data.data;
            setElections(data);
            setStats({
                total: data.length,
                active: data.filter((e) => e.status === "active").length,
                ended: data.filter((e) => e.status === "ended").length,
                draft: data.filter((e) => e.status === "draft").length,
            });
        } catch (error) {
            toast.error("Failed to load elections");
        } finally {
            setLoading(false);
        }
    };

    const handleEndElection = async (id) => {
        if (!confirm("Are you sure you want to end this election?")) return;
        try {
            await api.put(`/elections/${id}/end`);
            toast.success("Election ended");
            fetchElections();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to end election");
        }
    };

    const handleDeleteElection = async (id) => {
        if (!confirm("Are you sure you want to delete this draft election?")) return;
        try {
            await api.delete(`/elections/${id}`);
            toast.success("Election deleted");
            fetchElections();
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to delete election");
        }
    };

    const statCards = [
        { label: "Total Elections", value: stats.total, icon: HiChartBar, color: "from-primary-500 to-primary-600" },
        { label: "Active", value: stats.active, icon: HiPlay, color: "from-green-500 to-emerald-500" },
        { label: "Ended", value: stats.ended, icon: HiCheckCircle, color: "from-red-500 to-orange-500" },
        { label: "Drafts", value: stats.draft, icon: HiClock, color: "from-yellow-500 to-amber-500" },
    ];

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <h1 className="text-3xl font-display font-bold">Admin Dashboard</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        Manage elections and monitor voting progress
                    </p>
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                >
                    <Link
                        to="/admin/create-election"
                        className="btn-primary flex items-center gap-2 mt-4 sm:mt-0"
                    >
                        <HiPlus className="w-5 h-5" />
                        Create Election
                    </Link>
                </motion.div>
            </div>

            {/* Stat Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {statCards.map((stat, i) => (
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

            {/* Elections List */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
            >
                <h2 className="text-xl font-semibold mb-4">All Elections</h2>
                {loading ? (
                    <div className="flex justify-center py-12">
                        <div className="w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                    </div>
                ) : elections.length === 0 ? (
                    <div className="glass-card p-12 text-center">
                        <HiChartBar className="w-16 h-16 mx-auto text-gray-300 dark:text-dark-300 mb-4" />
                        <h3 className="text-xl font-semibold mb-2">No Elections Yet</h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-4">
                            Create your first election to get started
                        </p>
                        <Link
                            to="/admin/create-election"
                            className="btn-primary inline-flex items-center gap-2"
                        >
                            <HiPlus className="w-5 h-5" />
                            Create Election
                        </Link>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {elections.map((election, i) => (
                            <motion.div
                                key={election._id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.1 * i }}
                                className="glass-card p-5 card-hover"
                            >
                                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-3 mb-2">
                                            <h3 className="text-lg font-semibold">
                                                {election.title}
                                            </h3>
                                            <span
                                                className={`px-3 py-0.5 rounded-full text-xs font-medium text-white ${getStatusColor(
                                                    election.status
                                                )}`}
                                            >
                                                {election.status.toUpperCase()}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-1 mb-2">
                                            {election.description}
                                        </p>
                                        <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-gray-400">
                                            <span className="flex items-center gap-1">
                                                <HiClock className="w-3.5 h-3.5" />
                                                {formatDate(election.startTime)} →{" "}
                                                {formatDate(election.endTime)}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <HiUsers className="w-3.5 h-3.5" />
                                                {election.candidates?.length || 0} candidates
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <HiChartBar className="w-3.5 h-3.5" />
                                                {election.totalVotes || 0} votes
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Link
                                            to={`/results/${election._id}`}
                                            className="p-2.5 rounded-xl text-gray-500 hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-500 transition-colors"
                                            title="View Results"
                                        >
                                            <HiEye className="w-5 h-5" />
                                        </Link>
                                        {election.status === "active" && (
                                            <button
                                                onClick={() => handleEndElection(election._id)}
                                                className="p-2.5 rounded-xl text-gray-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors"
                                                title="End Election"
                                            >
                                                <HiStop className="w-5 h-5" />
                                            </button>
                                        )}
                                        {election.status === "draft" && (
                                            <button
                                                onClick={() => handleDeleteElection(election._id)}
                                                className="p-2.5 rounded-xl text-gray-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors"
                                                title="Delete Draft"
                                            >
                                                <HiTrash className="w-5 h-5" />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                )}
            </motion.div>
        </div>
    );
}

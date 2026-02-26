import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import api from "../services/api";
import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Legend,
} from "recharts";
import toast from "react-hot-toast";
import {
    HiArrowLeft,
    HiChartBar,
    HiUsers,
    HiClock,
    HiRefresh,
} from "react-icons/hi";
import { formatDate } from "../utils/helpers";

const CHART_COLORS = [
    "#5c7cfa",
    "#f06595",
    "#51cf66",
    "#ffd43b",
    "#ff6b6b",
    "#845ef7",
    "#22b8cf",
    "#ff922b",
];

export default function Results() {
    const { electionId } = useParams();
    const [results, setResults] = useState(null);
    const [loading, setLoading] = useState(true);
    const [chartType, setChartType] = useState("bar");

    useEffect(() => {
        fetchResults();
    }, [electionId]);

    const fetchResults = async () => {
        setLoading(true);
        try {
            const res = await api.get(`/results/${electionId}`);
            setResults(res.data.data);
        } catch (error) {
            toast.error("Failed to load results");
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!results) {
        return (
            <div className="max-w-3xl mx-auto px-4 py-16 text-center">
                <h2 className="text-2xl font-bold mb-4">Results Not Available</h2>
                <Link to="/dashboard" className="btn-primary">
                    Go Back
                </Link>
            </div>
        );
    }

    const chartData = results.candidates.map((c) => ({
        name: c.name,
        votes: c.votes,
        percentage: parseFloat(c.percentage),
    }));

    const winner =
        results.election.status === "ended" && results.candidates.length > 0
            ? results.candidates[0]
            : null;

    return (
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
            <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-500 mb-6 transition-colors"
            >
                <HiArrowLeft className="w-4 h-4" />
                Back
            </Link>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-display font-bold">
                            {results.election.title}
                        </h1>
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                            <span className="flex items-center gap-1">
                                <HiUsers className="w-4 h-4" />
                                {results.election.totalVotes} total votes
                            </span>
                            <span className="flex items-center gap-1">
                                <HiClock className="w-4 h-4" />
                                {results.election.status.toUpperCase()}
                            </span>
                        </div>
                    </div>
                    <button
                        onClick={fetchResults}
                        className="btn-secondary !py-2 !px-4 text-sm flex items-center gap-2 mt-4 sm:mt-0"
                    >
                        <HiRefresh className="w-4 h-4" />
                        Refresh
                    </button>
                </div>

                {/* Winner Banner */}
                {winner && winner.votes > 0 && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="mb-8 p-6 rounded-2xl gradient-primary text-white text-center"
                    >
                        <p className="text-sm uppercase tracking-wider opacity-80 mb-1">
                            🏆 Winner
                        </p>
                        <h2 className="text-3xl font-display font-bold">{winner.name}</h2>
                        <p className="text-lg opacity-90 mt-1">
                            {winner.votes} votes ({winner.percentage}%)
                        </p>
                    </motion.div>
                )}

                {/* Chart Type Toggle */}
                <div className="flex items-center gap-2 mb-6">
                    <button
                        onClick={() => setChartType("bar")}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
              ${chartType === "bar"
                                ? "gradient-primary text-white"
                                : "bg-gray-100 dark:bg-dark-600 text-gray-500"
                            }`}
                    >
                        Bar Chart
                    </button>
                    <button
                        onClick={() => setChartType("pie")}
                        className={`px-4 py-2 rounded-xl text-sm font-medium transition-all
              ${chartType === "pie"
                                ? "gradient-primary text-white"
                                : "bg-gray-100 dark:bg-dark-600 text-gray-500"
                            }`}
                    >
                        Pie Chart
                    </button>
                </div>

                {/* Charts */}
                <div className="glass-card p-6 mb-8">
                    {results.election.totalVotes === 0 ? (
                        <div className="text-center py-12">
                            <HiChartBar className="w-16 h-16 mx-auto text-gray-300 dark:text-dark-300 mb-4" />
                            <h3 className="text-xl font-semibold mb-2">No Votes Yet</h3>
                            <p className="text-gray-500 dark:text-gray-400">
                                Results will appear once votes are cast
                            </p>
                        </div>
                    ) : chartType === "bar" ? (
                        <ResponsiveContainer width="100%" height={350}>
                            <BarChart data={chartData} barSize={50}>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    stroke="#374151"
                                    opacity={0.3}
                                />
                                <XAxis
                                    dataKey="name"
                                    tick={{ fontSize: 13 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fontSize: 13 }}
                                />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "#1a1b1e",
                                        border: "1px solid #373a40",
                                        borderRadius: "12px",
                                        color: "#fff",
                                    }}
                                    formatter={(value) => [`${value} votes`, "Votes"]}
                                />
                                <Bar dataKey="votes" radius={[8, 8, 0, 0]}>
                                    {chartData.map((_, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <ResponsiveContainer width="100%" height={350}>
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    cx="50%"
                                    cy="50%"
                                    outerRadius={120}
                                    innerRadius={60}
                                    dataKey="votes"
                                    label={({ name, percentage }) =>
                                        `${name} (${percentage}%)`
                                    }
                                    strokeWidth={2}
                                >
                                    {chartData.map((_, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: "#1a1b1e",
                                        border: "1px solid #373a40",
                                        borderRadius: "12px",
                                        color: "#fff",
                                    }}
                                />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Candidate Results Table */}
                <div className="glass-card overflow-hidden">
                    <div className="p-5 border-b border-gray-200/50 dark:border-dark-400/30">
                        <h3 className="font-semibold text-lg">Detailed Results</h3>
                    </div>
                    <div className="divide-y divide-gray-200/50 dark:divide-dark-400/30">
                        {results.candidates.map((candidate, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="p-5 flex items-center gap-4"
                            >
                                <div
                                    className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold
                    ${i === 0 && winner?.votes > 0 ? "gradient-primary" : "bg-gray-400 dark:bg-dark-400"}`}
                                >
                                    #{i + 1}
                                </div>
                                <div className="flex-1">
                                    <h4 className="font-medium">{candidate.name}</h4>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        {candidate.party}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="font-display font-bold text-lg">
                                        {candidate.votes}
                                    </p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        {candidate.percentage}%
                                    </p>
                                </div>
                                <div className="hidden sm:block w-32">
                                    <div className="w-full bg-gray-200 dark:bg-dark-500 rounded-full h-2">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${candidate.percentage}%` }}
                                            transition={{ delay: 0.5 + i * 0.1, duration: 0.8 }}
                                            className="h-2 rounded-full"
                                            style={{
                                                backgroundColor:
                                                    CHART_COLORS[i % CHART_COLORS.length],
                                            }}
                                        />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </motion.div>
        </div>
    );
}

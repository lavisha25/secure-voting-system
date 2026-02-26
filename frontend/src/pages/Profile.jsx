import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useWeb3 } from "../context/Web3Context";
import { formatAddress, formatDate } from "../utils/helpers";
import toast from "react-hot-toast";
import {
    HiUser,
    HiMail,
    HiShieldCheck,
    HiCube,
    HiCheckCircle,
    HiExternalLink,
} from "react-icons/hi";

export default function Profile() {
    const { user, updateUser } = useAuth();
    const { account, connectWallet, disconnectWallet } = useWeb3();
    const [votedElections, setVotedElections] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchVotedElections();
    }, []);

    const fetchVotedElections = async () => {
        try {
            const res = await api.get("/votes/my-votes");
            setVotedElections(res.data.data);
        } catch (error) {
            console.error("Failed to load voting history");
        } finally {
            setLoading(false);
        }
    };

    const handleLinkWallet = async () => {
        if (!account) {
            const addr = await connectWallet();
            if (addr) {
                try {
                    await api.put("/auth/wallet", { walletAddress: addr });
                    updateUser({ walletAddress: addr });
                    toast.success("Wallet linked to account");
                } catch {
                    toast.error("Failed to link wallet");
                }
            }
        } else {
            try {
                await api.put("/auth/wallet", { walletAddress: account });
                updateUser({ walletAddress: account });
                toast.success("Wallet linked to account");
            } catch {
                toast.error("Failed to link wallet");
            }
        }
    };

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h1 className="text-3xl font-display font-bold mb-8">Profile</h1>

                {/* User Info Card */}
                <div className="glass-card p-6 sm:p-8 mb-6">
                    <div className="flex items-start gap-5">
                        <div className="w-16 h-16 rounded-2xl gradient-primary flex items-center justify-center text-white text-2xl font-bold shadow-lg shadow-primary-500/20">
                            {user?.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>
                        <div className="flex-1">
                            <h2 className="text-xl font-display font-bold">{user?.name}</h2>
                            <div className="mt-3 space-y-2">
                                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                                    <HiMail className="w-4 h-4" />
                                    {user?.email}
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                    <HiShieldCheck className="w-4 h-4 text-primary-500" />
                                    <span
                                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium 
                      ${user?.role === "ADMIN"
                                                ? "bg-accent-100 dark:bg-accent-900/30 text-accent-700 dark:text-accent-400"
                                                : "bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-400"
                                            }`}
                                    >
                                        {user?.role}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Wallet Section */}
                <div className="glass-card p-6 sm:p-8 mb-6">
                    <h3 className="flex items-center gap-2 text-lg font-semibold mb-4">
                        <HiCube className="w-5 h-5 text-primary-500" />
                        Wallet Connection
                    </h3>

                    {account ? (
                        <div className="space-y-4">
                            <div className="flex items-center gap-3 p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                                <span className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
                                <div className="flex-1">
                                    <p className="text-sm font-medium text-green-700 dark:text-green-400">
                                        Connected
                                    </p>
                                    <p className="font-mono text-xs text-green-600 dark:text-green-500 break-all">
                                        {account}
                                    </p>
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={handleLinkWallet}
                                    className="btn-primary !py-2 !px-4 text-sm"
                                >
                                    Link to Account
                                </button>
                                <button
                                    onClick={disconnectWallet}
                                    className="btn-secondary !py-2 !px-4 text-sm"
                                >
                                    Disconnect
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                                Connect your MetaMask wallet to participate in blockchain voting
                            </p>
                            <button
                                onClick={connectWallet}
                                className="btn-primary flex items-center gap-2"
                            >
                                <HiExternalLink className="w-5 h-5" />
                                Connect MetaMask
                            </button>
                        </div>
                    )}

                    {user?.walletAddress && (
                        <div className="mt-4 p-3 rounded-lg bg-gray-50 dark:bg-dark-600 text-xs">
                            <span className="text-gray-500">Linked wallet: </span>
                            <span className="font-mono">
                                {formatAddress(user.walletAddress)}
                            </span>
                        </div>
                    )}
                </div>

                {/* Voting History */}
                <div className="glass-card p-6 sm:p-8">
                    <h3 className="flex items-center gap-2 text-lg font-semibold mb-4">
                        <HiCheckCircle className="w-5 h-5 text-green-500" />
                        Voting History
                    </h3>

                    {loading ? (
                        <div className="flex justify-center py-8">
                            <div className="w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    ) : votedElections.length === 0 ? (
                        <div className="text-center py-8">
                            <HiUser className="w-12 h-12 mx-auto text-gray-300 dark:text-dark-300 mb-3" />
                            <p className="text-gray-500 dark:text-gray-400">
                                No votes cast yet
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {votedElections.map((election, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="flex items-center gap-4 p-4 rounded-xl border border-gray-200/50 dark:border-dark-400/30"
                                >
                                    <HiCheckCircle className="w-5 h-5 text-green-500 shrink-0" />
                                    <div className="flex-1 min-w-0">
                                        <p className="font-medium truncate">{election.title}</p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            {election.status} • {election.totalVotes} total votes
                                        </p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
}

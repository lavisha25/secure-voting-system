import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../services/api";
import { useWeb3 } from "../context/Web3Context";
import toast from "react-hot-toast";
import {
    HiPlus,
    HiTrash,
    HiArrowRight,
    HiCalendar,
    HiDocumentText,
    HiUserGroup,
    HiCube,
} from "react-icons/hi";

export default function CreateElection() {
    const navigate = useNavigate();
    const { createElectionOnChain, account, connectWallet } = useWeb3();

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);

    // Election form
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [startTime, setStartTime] = useState("");
    const [endTime, setEndTime] = useState("");

    // Candidates
    const [candidates, setCandidates] = useState([
        { name: "", party: "", description: "" },
        { name: "", party: "", description: "" },
    ]);

    const addCandidate = () => {
        setCandidates([...candidates, { name: "", party: "", description: "" }]);
    };

    const removeCandidate = (index) => {
        if (candidates.length <= 2) {
            toast.error("Minimum 2 candidates required");
            return;
        }
        setCandidates(candidates.filter((_, i) => i !== index));
    };

    const updateCandidate = (index, field, value) => {
        const updated = [...candidates];
        updated[index][field] = value;
        setCandidates(updated);
    };

    const handleCreate = async () => {
        // Validate
        if (!title || !description || !startTime || !endTime) {
            toast.error("Please fill in all election details");
            return;
        }
        if (new Date(endTime) <= new Date(startTime)) {
            toast.error("End time must be after start time");
            return;
        }
        const validCandidates = candidates.filter((c) => c.name.trim());
        if (validCandidates.length < 2) {
            toast.error("At least 2 candidates with names are required");
            return;
        }

        if (!account) {
            toast.error("Please connect your wallet first");
            await connectWallet();
            return;
        }

        setLoading(true);
        try {
            // Step 1: Create election in DB
            const electionRes = await api.post("/elections", {
                title,
                description,
                startTime,
                endTime,
            });
            const election = electionRes.data.data;

            // Step 2: Add candidates
            for (const candidate of validCandidates) {
                await api.post(`/elections/${election._id}/candidates`, {
                    name: candidate.name,
                    party: candidate.party || "Independent",
                    description: candidate.description || "",
                });
            }

            // Step 3: Create on-chain (using a numeric ID from the timestamp)
            const onChainId = Date.now() % 1000000; // Numeric ID for on-chain
            const endTimestamp = Math.floor(new Date(endTime).getTime() / 1000);

            try {
                await createElectionOnChain(onChainId, endTimestamp);
                toast.success("Election created on blockchain!");

                // Step 4: Publish election with on-chain ID
                await api.put(`/elections/${election._id}/publish`, { onChainId });
                toast.success("Election published successfully!");
            } catch (err) {
                console.error("Blockchain error:", err);
                toast.success("Election created in database (blockchain publish pending)");
            }

            navigate("/admin");
        } catch (error) {
            toast.error(error.response?.data?.message || "Failed to create election");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h1 className="text-3xl font-display font-bold mb-2">
                    Create Election
                </h1>
                <p className="text-gray-500 dark:text-gray-400 mb-8">
                    Set up a new election with candidates. It will be deployed to the
                    blockchain.
                </p>

                {/* Step indicator */}
                <div className="flex items-center gap-4 mb-8">
                    {[
                        { num: 1, label: "Details", icon: HiDocumentText },
                        { num: 2, label: "Candidates", icon: HiUserGroup },
                        { num: 3, label: "Deploy", icon: HiCube },
                    ].map((s, i) => (
                        <div key={i} className="flex items-center gap-2">
                            <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center font-medium text-sm transition-all
                  ${step >= s.num
                                        ? "gradient-primary text-white shadow-lg shadow-primary-500/20"
                                        : "bg-gray-100 dark:bg-dark-600 text-gray-400"
                                    }`}
                            >
                                <s.icon className="w-5 h-5" />
                            </div>
                            <span
                                className={`text-sm font-medium hidden sm:block ${step >= s.num
                                        ? "text-primary-600 dark:text-primary-400"
                                        : "text-gray-400"
                                    }`}
                            >
                                {s.label}
                            </span>
                            {i < 2 && (
                                <div
                                    className={`w-8 h-0.5 ${step > s.num
                                            ? "bg-primary-500"
                                            : "bg-gray-200 dark:bg-dark-500"
                                        }`}
                                />
                            )}
                        </div>
                    ))}
                </div>

                <div className="glass-card p-6 sm:p-8">
                    <AnimatePresence mode="wait">
                        {/* Step 1: Details */}
                        {step === 1 && (
                            <motion.div
                                key="step1"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-5"
                            >
                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Election Title
                                    </label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="input-field"
                                        placeholder="e.g., Student Body President 2026"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">
                                        Description
                                    </label>
                                    <textarea
                                        value={description}
                                        onChange={(e) => setDescription(e.target.value)}
                                        className="input-field min-h-[100px] resize-none"
                                        placeholder="Describe the election..."
                                    />
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            <HiCalendar className="inline w-4 h-4 mr-1" />
                                            Start Time
                                        </label>
                                        <input
                                            type="datetime-local"
                                            value={startTime}
                                            onChange={(e) => setStartTime(e.target.value)}
                                            className="input-field"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-2">
                                            <HiCalendar className="inline w-4 h-4 mr-1" />
                                            End Time
                                        </label>
                                        <input
                                            type="datetime-local"
                                            value={endTime}
                                            onChange={(e) => setEndTime(e.target.value)}
                                            className="input-field"
                                        />
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <button
                                        onClick={() => {
                                            if (!title || !description || !startTime || !endTime) {
                                                toast.error("Please fill all fields");
                                                return;
                                            }
                                            setStep(2);
                                        }}
                                        className="btn-primary flex items-center gap-2"
                                    >
                                        Next: Candidates
                                        <HiArrowRight className="w-5 h-5" />
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {/* Step 2: Candidates */}
                        {step === 2 && (
                            <motion.div
                                key="step2"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-4"
                            >
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-lg font-semibold">
                                        Candidates ({candidates.length})
                                    </h3>
                                    <button
                                        onClick={addCandidate}
                                        className="btn-secondary !py-2 !px-4 text-sm flex items-center gap-1"
                                    >
                                        <HiPlus className="w-4 h-4" />
                                        Add
                                    </button>
                                </div>

                                {candidates.map((candidate, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="p-4 rounded-xl border border-gray-200 dark:border-dark-400 space-y-3"
                                    >
                                        <div className="flex items-center justify-between">
                                            <span className="text-sm font-medium text-gray-500">
                                                Candidate {i + 1}
                                            </span>
                                            <button
                                                onClick={() => removeCandidate(i)}
                                                className="p-1.5 rounded-lg text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
                                            >
                                                <HiTrash className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <input
                                            type="text"
                                            value={candidate.name}
                                            onChange={(e) =>
                                                updateCandidate(i, "name", e.target.value)
                                            }
                                            className="input-field !py-2"
                                            placeholder="Full Name"
                                        />
                                        <div className="grid grid-cols-2 gap-3">
                                            <input
                                                type="text"
                                                value={candidate.party}
                                                onChange={(e) =>
                                                    updateCandidate(i, "party", e.target.value)
                                                }
                                                className="input-field !py-2"
                                                placeholder="Party (optional)"
                                            />
                                            <input
                                                type="text"
                                                value={candidate.description}
                                                onChange={(e) =>
                                                    updateCandidate(i, "description", e.target.value)
                                                }
                                                className="input-field !py-2"
                                                placeholder="Description (optional)"
                                            />
                                        </div>
                                    </motion.div>
                                ))}

                                <div className="flex justify-between pt-4">
                                    <button
                                        onClick={() => setStep(1)}
                                        className="btn-secondary"
                                    >
                                        Back
                                    </button>
                                    <button
                                        onClick={() => {
                                            const valid = candidates.filter((c) => c.name.trim());
                                            if (valid.length < 2) {
                                                toast.error("At least 2 named candidates required");
                                                return;
                                            }
                                            setStep(3);
                                        }}
                                        className="btn-primary flex items-center gap-2"
                                    >
                                        Next: Deploy
                                        <HiArrowRight className="w-5 h-5" />
                                    </button>
                                </div>
                            </motion.div>
                        )}

                        {/* Step 3: Review & Deploy */}
                        {step === 3 && (
                            <motion.div
                                key="step3"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-6"
                            >
                                <div>
                                    <h3 className="text-lg font-semibold mb-4">
                                        Review & Deploy
                                    </h3>
                                    <div className="space-y-3 p-4 rounded-xl bg-gray-50 dark:bg-dark-600">
                                        <div>
                                            <span className="text-sm text-gray-500">Title:</span>
                                            <p className="font-medium">{title}</p>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">
                                                Description:
                                            </span>
                                            <p className="text-sm">{description}</p>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div>
                                                <span className="text-sm text-gray-500">Start:</span>
                                                <p className="text-sm font-medium">
                                                    {new Date(startTime).toLocaleString()}
                                                </p>
                                            </div>
                                            <div>
                                                <span className="text-sm text-gray-500">End:</span>
                                                <p className="text-sm font-medium">
                                                    {new Date(endTime).toLocaleString()}
                                                </p>
                                            </div>
                                        </div>
                                        <div>
                                            <span className="text-sm text-gray-500">
                                                Candidates:
                                            </span>
                                            <div className="mt-2 space-y-1">
                                                {candidates
                                                    .filter((c) => c.name.trim())
                                                    .map((c, i) => (
                                                        <div
                                                            key={i}
                                                            className="text-sm flex items-center gap-2"
                                                        >
                                                            <span className="w-6 h-6 rounded-full gradient-primary text-white flex items-center justify-center text-xs font-bold">
                                                                {i + 1}
                                                            </span>
                                                            {c.name}
                                                            {c.party && (
                                                                <span className="text-gray-400">
                                                                    ({c.party})
                                                                </span>
                                                            )}
                                                        </div>
                                                    ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {!account && (
                                    <div className="p-4 rounded-xl bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 text-yellow-800 dark:text-yellow-200 text-sm">
                                        ⚠️ Please connect your MetaMask wallet to deploy the
                                        election on-chain.
                                    </div>
                                )}

                                <div className="flex justify-between">
                                    <button
                                        onClick={() => setStep(2)}
                                        className="btn-secondary"
                                    >
                                        Back
                                    </button>
                                    <button
                                        onClick={handleCreate}
                                        disabled={loading}
                                        className="btn-primary flex items-center gap-2"
                                    >
                                        {loading ? (
                                            <>
                                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Deploying...
                                            </>
                                        ) : (
                                            <>
                                                <HiCube className="w-5 h-5" />
                                                Create & Deploy
                                            </>
                                        )}
                                    </button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </motion.div>
        </div>
    );
}

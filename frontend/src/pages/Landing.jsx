import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import {
    HiShieldCheck,
    HiLightningBolt,
    HiEye,
    HiLockClosed,
    HiChevronRight,
    HiCube,
} from "react-icons/hi";

const features = [
    {
        icon: HiShieldCheck,
        title: "Tamper-Proof Voting",
        desc: "Every vote is hashed and stored on the Ethereum blockchain, making it impossible to alter or delete.",
        color: "from-blue-500 to-cyan-500",
    },
    {
        icon: HiLockClosed,
        title: "End-to-End Security",
        desc: "SHA-256 hashing, JWT authentication, MetaMask wallet signatures — military-grade security.",
        color: "from-purple-500 to-pink-500",
    },
    {
        icon: HiEye,
        title: "Full Transparency",
        desc: "Anyone can verify election results directly from blockchain events. No central authority.",
        color: "from-green-500 to-emerald-500",
    },
    {
        icon: HiLightningBolt,
        title: "Real-Time Results",
        desc: "Watch votes come in live with beautiful animated charts powered by blockchain events.",
        color: "from-orange-500 to-red-500",
    },
];

const fadeUp = {
    hidden: { opacity: 0, y: 30 },
    visible: (i) => ({
        opacity: 1,
        y: 0,
        transition: { delay: i * 0.15, duration: 0.6, ease: "easeOut" },
    }),
};

export default function Landing() {
    const { user } = useAuth();

    return (
        <div className="overflow-hidden">
            {/* ─── Hero Section ─── */}
            <section className="relative min-h-[90vh] flex items-center">
                {/* Animated background */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-primary-500/20 rounded-full blur-[120px] animate-pulse-slow" />
                    <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] bg-accent-500/20 rounded-full blur-[120px] animate-pulse-slow" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-[100px] animate-float" />
                </div>

                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                    <div className="text-center">
                        {/* Badge */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5 }}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8"
                        >
                            <HiCube className="w-4 h-4 text-primary-500" />
                            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Powered by Ethereum Blockchain
                            </span>
                        </motion.div>

                        {/* Heading */}
                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1, duration: 0.7 }}
                            className="text-5xl sm:text-6xl lg:text-7xl font-display font-extrabold leading-tight mb-6"
                        >
                            <span className="block">The Future of</span>
                            <span className="gradient-text animate-gradient">
                                Secure Voting
                            </span>
                        </motion.h1>

                        {/* Subtitle */}
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3, duration: 0.6 }}
                            className="max-w-2xl mx-auto text-lg sm:text-xl text-gray-600 dark:text-gray-400 mb-10 leading-relaxed"
                        >
                            A decentralized, transparent, and tamper-proof voting platform.
                            Cast your vote with confidence — every ballot is cryptographically
                            secured on the blockchain.
                        </motion.p>

                        {/* CTA Buttons */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.5, duration: 0.6 }}
                            className="flex flex-col sm:flex-row items-center justify-center gap-4"
                        >
                            {user ? (
                                <Link
                                    to={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                                    className="btn-primary text-lg px-8 py-4 flex items-center gap-2"
                                >
                                    Go to Dashboard
                                    <HiChevronRight className="w-5 h-5" />
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        to="/register"
                                        className="btn-primary text-lg px-8 py-4 flex items-center gap-2"
                                    >
                                        Get Started
                                        <HiChevronRight className="w-5 h-5" />
                                    </Link>
                                    <Link
                                        to="/login"
                                        className="btn-secondary text-lg px-8 py-4"
                                    >
                                        Sign In
                                    </Link>
                                </>
                            )}
                        </motion.div>

                        {/* Stats */}
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.7, duration: 0.6 }}
                            className="mt-16 grid grid-cols-3 gap-8 max-w-lg mx-auto"
                        >
                            {[
                                { value: "100%", label: "On-Chain" },
                                { value: "SHA-256", label: "Encrypted" },
                                { value: "Zero", label: "Data Leaks" },
                            ].map((stat, i) => (
                                <div key={i} className="text-center">
                                    <div className="text-2xl sm:text-3xl font-display font-bold gradient-text">
                                        {stat.value}
                                    </div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                        {stat.label}
                                    </div>
                                </div>
                            ))}
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* ─── Features Section ─── */}
            <section className="py-24 relative">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
                            Why <span className="gradient-text">SecureVote</span>?
                        </h2>
                        <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                            Built with cutting-edge blockchain technology to ensure every
                            election is fair, transparent, and verifiable.
                        </p>
                    </motion.div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {features.map((feature, i) => (
                            <motion.div
                                key={i}
                                custom={i}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                variants={fadeUp}
                                className="glass-card p-6 card-hover group"
                            >
                                <div
                                    className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform duration-300`}
                                >
                                    <feature.icon className="w-6 h-6 text-white" />
                                </div>
                                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                                <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                                    {feature.desc}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── How It Works ─── */}
            <section className="py-24 bg-gray-50/50 dark:bg-dark-800/50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-16"
                    >
                        <h2 className="text-3xl sm:text-4xl font-display font-bold mb-4">
                            How It <span className="gradient-text">Works</span>
                        </h2>
                    </motion.div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {[
                            {
                                step: "01",
                                title: "Register & Connect",
                                desc: "Create your account and link your MetaMask wallet for secure identity verification.",
                            },
                            {
                                step: "02",
                                title: "Cast Your Vote",
                                desc: "Select your candidate. Your vote is SHA-256 hashed and signed with your wallet.",
                            },
                            {
                                step: "03",
                                title: "Verify On-Chain",
                                desc: "Your hashed vote is stored on Ethereum. Results are tallied from blockchain events.",
                            },
                        ].map((item, i) => (
                            <motion.div
                                key={i}
                                custom={i}
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                variants={fadeUp}
                                className="text-center"
                            >
                                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-primary text-white font-display font-bold text-2xl mb-4 shadow-lg shadow-primary-500/20">
                                    {item.step}
                                </div>
                                <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                                <p className="text-gray-600 dark:text-gray-400">
                                    {item.desc}
                                </p>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ─── Footer ─── */}
            <footer className="py-12 border-t border-gray-200/50 dark:border-dark-400/30">
                <div className="max-w-7xl mx-auto px-4 text-center">
                    <div className="flex items-center justify-center gap-2 mb-4">
                        <div className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center">
                            <span className="text-white font-bold">S</span>
                        </div>
                        <span className="font-display font-bold text-lg">SecureVote</span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        © 2026 SecureVote. Built with Ethereum, React & Node.js.
                        Decentralized and open-source.
                    </p>
                </div>
            </footer>
        </div>
    );
}

import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useWeb3 } from "../context/Web3Context";
import { formatAddress } from "../utils/helpers";
import {
    HiMenu,
    HiX,
    HiSun,
    HiMoon,
    HiLogout,
    HiUser,
    HiChartBar,
    HiViewGrid,
} from "react-icons/hi";

export default function Navbar() {
    const { user, logout } = useAuth();
    const { dark, toggleTheme } = useTheme();
    const { account, connectWallet, disconnectWallet, connecting } = useWeb3();
    const [mobileOpen, setMobileOpen] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        disconnectWallet();
        navigate("/");
        setMobileOpen(false);
    };

    const NavLink = ({ to, children, icon: Icon }) => {
        const active = location.pathname === to;
        return (
            <Link
                to={to}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200
          ${active
                        ? "bg-primary-500/10 text-primary-500 dark:text-primary-400"
                        : "text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-dark-600 hover:text-primary-500"
                    }`}
            >
                {Icon && <Icon className="w-4 h-4" />}
                {children}
            </Link>
        );
    };

    return (
        <nav className="sticky top-0 z-50 glass-card rounded-none border-x-0 border-t-0">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-lg shadow-primary-500/20 group-hover:shadow-primary-500/40 transition-shadow">
                            <span className="text-white font-bold text-lg">S</span>
                        </div>
                        <span className="font-display font-bold text-xl tracking-tight hidden sm:block">
                            <span className="gradient-text">Secure</span>Vote
                        </span>
                    </Link>

                    {/* Desktop nav */}
                    <div className="hidden md:flex items-center gap-1">
                        {user?.role === "ADMIN" && (
                            <>
                                <NavLink to="/admin" icon={HiViewGrid}>
                                    Dashboard
                                </NavLink>
                                <NavLink to="/admin/create-election" icon={HiChartBar}>
                                    Create Election
                                </NavLink>
                            </>
                        )}
                        {user?.role === "VOTER" && (
                            <NavLink to="/dashboard" icon={HiViewGrid}>
                                Dashboard
                            </NavLink>
                        )}
                        {user && (
                            <NavLink to="/profile" icon={HiUser}>
                                Profile
                            </NavLink>
                        )}
                    </div>

                    {/* Right side */}
                    <div className="flex items-center gap-2">
                        {/* Theme toggle */}
                        <button
                            onClick={toggleTheme}
                            className="p-2.5 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600 transition-colors"
                            aria-label="Toggle theme"
                        >
                            {dark ? (
                                <HiSun className="w-5 h-5" />
                            ) : (
                                <HiMoon className="w-5 h-5" />
                            )}
                        </button>

                        {/* Wallet */}
                        {user && (
                            <div>
                                {account ? (
                                    <button
                                        onClick={disconnectWallet}
                                        className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500/10 text-green-600 dark:text-green-400 text-sm font-medium hover:bg-green-500/20 transition-colors"
                                    >
                                        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                        {formatAddress(account)}
                                    </button>
                                ) : (
                                    <button
                                        onClick={connectWallet}
                                        disabled={connecting}
                                        className="hidden sm:flex btn-primary !py-2 !px-4 text-sm"
                                    >
                                        {connecting ? "Connecting..." : "Connect Wallet"}
                                    </button>
                                )}
                            </div>
                        )}

                        {/* Auth buttons */}
                        {!user ? (
                            <div className="hidden sm:flex items-center gap-2">
                                <Link to="/login" className="btn-secondary !py-2 !px-4 text-sm">
                                    Login
                                </Link>
                                <Link
                                    to="/register"
                                    className="btn-primary !py-2 !px-4 text-sm"
                                >
                                    Register
                                </Link>
                            </div>
                        ) : (
                            <button
                                onClick={handleLogout}
                                className="hidden sm:flex items-center gap-2 p-2.5 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-500 transition-colors"
                                title="Logout"
                            >
                                <HiLogout className="w-5 h-5" />
                            </button>
                        )}

                        {/* Mobile menu button */}
                        <button
                            onClick={() => setMobileOpen(!mobileOpen)}
                            className="md:hidden p-2.5 rounded-xl text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-600 transition-colors"
                        >
                            {mobileOpen ? (
                                <HiX className="w-5 h-5" />
                            ) : (
                                <HiMenu className="w-5 h-5" />
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile menu */}
            <AnimatePresence>
                {mobileOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="md:hidden overflow-hidden border-t border-gray-200/50 dark:border-dark-400/30"
                    >
                        <div className="p-4 space-y-2">
                            {user?.role === "ADMIN" && (
                                <>
                                    <NavLink to="/admin" icon={HiViewGrid}>
                                        Dashboard
                                    </NavLink>
                                    <NavLink to="/admin/create-election" icon={HiChartBar}>
                                        Create Election
                                    </NavLink>
                                </>
                            )}
                            {user?.role === "VOTER" && (
                                <NavLink to="/dashboard" icon={HiViewGrid}>
                                    Dashboard
                                </NavLink>
                            )}
                            {user && (
                                <NavLink to="/profile" icon={HiUser}>
                                    Profile
                                </NavLink>
                            )}

                            <div className="pt-2 border-t border-gray-200/50 dark:border-dark-400/30">
                                {!user ? (
                                    <div className="flex flex-col gap-2">
                                        <Link
                                            to="/login"
                                            onClick={() => setMobileOpen(false)}
                                            className="btn-secondary text-center text-sm"
                                        >
                                            Login
                                        </Link>
                                        <Link
                                            to="/register"
                                            onClick={() => setMobileOpen(false)}
                                            className="btn-primary text-center text-sm"
                                        >
                                            Register
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="space-y-2">
                                        {account ? (
                                            <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-green-500/10 text-green-600 dark:text-green-400 text-sm">
                                                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                                {formatAddress(account)}
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => {
                                                    connectWallet();
                                                    setMobileOpen(false);
                                                }}
                                                className="btn-primary w-full text-sm"
                                            >
                                                Connect Wallet
                                            </button>
                                        )}
                                        <button
                                            onClick={handleLogout}
                                            className="flex items-center gap-2 w-full px-4 py-2 rounded-xl text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 text-sm font-medium transition-colors"
                                        >
                                            <HiLogout className="w-4 h-4" />
                                            Logout
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}

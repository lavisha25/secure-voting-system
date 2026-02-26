import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";

// Layout
import Navbar from "./components/Navbar";

// Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AdminDashboard from "./pages/AdminDashboard";
import CreateElection from "./pages/CreateElection";
import VoterDashboard from "./pages/VoterDashboard";
import Voting from "./pages/Voting";
import Results from "./pages/Results";
import Profile from "./pages/Profile";

/** Route guard for authenticated users */
function PrivateRoute({ children, roles }) {
    const { user, loading } = useAuth();

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!user) return <Navigate to="/login" />;
    if (roles && !roles.includes(user.role)) return <Navigate to="/" />;
    return children;
}

export default function App() {
    return (
        <div className="min-h-screen">
            <Navbar />
            <Routes>
                {/* Public */}
                <Route path="/" element={<Landing />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Admin */}
                <Route
                    path="/admin"
                    element={
                        <PrivateRoute roles={["ADMIN"]}>
                            <AdminDashboard />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/admin/create-election"
                    element={
                        <PrivateRoute roles={["ADMIN"]}>
                            <CreateElection />
                        </PrivateRoute>
                    }
                />

                {/* Voter */}
                <Route
                    path="/dashboard"
                    element={
                        <PrivateRoute roles={["VOTER"]}>
                            <VoterDashboard />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/vote/:electionId"
                    element={
                        <PrivateRoute roles={["VOTER"]}>
                            <Voting />
                        </PrivateRoute>
                    }
                />

                {/* Shared */}
                <Route
                    path="/results/:electionId"
                    element={
                        <PrivateRoute>
                            <Results />
                        </PrivateRoute>
                    }
                />
                <Route
                    path="/profile"
                    element={
                        <PrivateRoute>
                            <Profile />
                        </PrivateRoute>
                    }
                />

                {/* Catch-all */}
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </div>
    );
}

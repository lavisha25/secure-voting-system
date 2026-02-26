require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const { initWeb3 } = require("./utils/web3");

const app = express();

// ──────────────────────── Middleware ────────────────────────

app.use(
    cors({
        origin: process.env.FRONTEND_URL || "http://localhost:5173",
        credentials: true,
    })
);
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// ──────────────────────── Routes ────────────────────────

app.use("/api/auth", require("./routes/auth"));
app.use("/api/elections", require("./routes/elections"));
app.use("/api/elections", require("./routes/candidates"));
app.use("/api/votes", require("./routes/votes"));
app.use("/api/results", require("./routes/results"));

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "Voting System API is running",
        timestamp: new Date().toISOString(),
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: `Route ${req.originalUrl} not found`,
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error("❌ Server Error:", err);
    res.status(500).json({
        success: false,
        message: "Internal server error",
        error: process.env.NODE_ENV === "development" ? err.message : undefined,
    });
});

// ──────────────────────── Start Server ────────────────────────

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Connect to MongoDB
        await connectDB();

        // Initialize Web3 connection
        initWeb3();

        app.listen(PORT, () => {
            console.log(`\n🚀 Server running on port ${PORT}`);
            console.log(`📡 API: http://localhost:${PORT}/api`);
            console.log(`🏥 Health: http://localhost:${PORT}/api/health\n`);
        });
    } catch (error) {
        console.error("❌ Failed to start server:", error);
        process.exit(1);
    }
};

startServer();

const mongoose = require("mongoose");
let MongoMemoryServer;

// Try to load mongodb-memory-server optionally
try {
    MongoMemoryServer = require("mongodb-memory-server").MongoMemoryServer;
} catch (e) {
    console.log("⚠️  mongodb-memory-server not found, skipping in-memory fallback.");
}

/**
 * Connect to MongoDB with Fallback to In-Memory Database
 */
const connectDB = async () => {
    try {
        // 1. Try connecting to local/remote MongoDB first
        await mongoose.connect(process.env.MONGODB_URI);
        console.log(`✅ MongoDB connected: ${mongoose.connection.host}`);
    } catch (error) {
        console.error(`❌ Local MongoDB connection failed: ${error.message}`);

        // 2. If failed, try to start In-Memory MongoDB
        if (MongoMemoryServer) {
            console.log("\n⚠️  Attempting to start In-Memory MongoDB (Fallback Mode)...");
            console.log("⏳ This may take a few moments...");

            try {
                const mongod = await MongoMemoryServer.create();
                const uri = mongod.getUri();

                await mongoose.connect(uri);
                console.log(`\n✅ In-Memory MongoDB connected successfully!`);
                console.log(`📝 Connection URI: ${uri}`);
                console.log(`ℹ️  Note: Data will be lost when the server restarts.\n`);
            } catch (innerError) {
                console.error(`❌ In-Memory MongoDB init failed: ${innerError.message}`);
                process.exit(1);
            }
        } else {
            // No fallback available
            console.error("❌ No fallback database available.");
            process.exit(1);
        }
    }
};

module.exports = connectDB;

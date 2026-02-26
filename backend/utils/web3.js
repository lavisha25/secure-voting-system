const { ethers } = require("ethers");
const path = require("path");
const fs = require("fs");

let provider = null;
let contract = null;

/**
 * Initialize Web3 provider and contract instance.
 */
const initWeb3 = () => {
    try {
        provider = new ethers.JsonRpcProvider(process.env.BLOCKCHAIN_RPC_URL);

        // Load contract ABI from Hardhat artifacts
        const artifactPath = path.join(
            __dirname,
            "../../blockchain/artifacts/contracts/VotingSystem.sol/VotingSystem.json"
        );

        if (!fs.existsSync(artifactPath)) {
            console.warn(
                "⚠️  Contract artifact not found. Compile and deploy the contract first."
            );
            return;
        }

        const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
        const contractAddress = process.env.CONTRACT_ADDRESS;

        if (!contractAddress || contractAddress === "YOUR_DEPLOYED_CONTRACT_ADDRESS") {
            console.warn("⚠️  CONTRACT_ADDRESS not set in .env");
            return;
        }

        contract = new ethers.Contract(contractAddress, artifact.abi, provider);
        console.log("✅ Web3 connected to contract:", contractAddress);
    } catch (error) {
        console.error("❌ Web3 initialization error:", error.message);
    }
};

/**
 * Get the contract instance.
 */
const getContract = () => {
    if (!contract) {
        initWeb3();
    }
    return contract;
};

/**
 * Get a signer (for admin transactions).
 */
const getSigner = () => {
    if (!provider) {
        initWeb3();
    }

    const wallet = new ethers.Wallet(process.env.OWNER_PRIVATE_KEY, provider);
    return wallet;
};

/**
 * Get the contract connected with a signer.
 */
const getSignedContract = () => {
    const signer = getSigner();
    const artifactPath = path.join(
        __dirname,
        "../../blockchain/artifacts/contracts/VotingSystem.sol/VotingSystem.json"
    );
    const artifact = JSON.parse(fs.readFileSync(artifactPath, "utf8"));
    return new ethers.Contract(
        process.env.CONTRACT_ADDRESS,
        artifact.abi,
        signer
    );
};

module.exports = {
    initWeb3,
    getContract,
    getSigner,
    getSignedContract,
};

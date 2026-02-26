const hre = require("hardhat");

async function main() {
    console.log("🚀 Deploying VotingSystem contract...\n");

    const [deployer] = await hre.ethers.getSigners();
    console.log("📋 Deploying with account:", deployer.address);
    console.log(
        "💰 Account balance:",
        hre.ethers.formatEther(await hre.ethers.provider.getBalance(deployer.address)),
        "ETH\n"
    );

    // Deploy the contract
    const VotingSystem = await hre.ethers.getContractFactory("VotingSystem");
    const votingSystem = await VotingSystem.deploy();
    await votingSystem.waitForDeployment();

    const contractAddress = await votingSystem.getAddress();
    console.log("✅ VotingSystem deployed to:", contractAddress);
    console.log("👤 Contract owner:", await votingSystem.owner());
    console.log("\n📝 Save this contract address in your .env files!");
    console.log(`   VITE_CONTRACT_ADDRESS=${contractAddress}`);
    console.log(`   CONTRACT_ADDRESS=${contractAddress}`);
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error("❌ Deployment failed:", error);
        process.exit(1);
    });

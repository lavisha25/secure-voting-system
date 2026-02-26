import { createContext, useContext, useState, useCallback } from "react";
import { ethers } from "ethers";
import toast from "react-hot-toast";

const Web3Context = createContext();

// Contract ABI — only the functions/events we use from the frontend
const CONTRACT_ABI = [
    "function createElection(uint256 _electionId, uint256 _endTime) external",
    "function castVote(uint256 _electionId, bytes32 _hashedVote) external",
    "function checkIfVoted(uint256 _electionId, address _voter) external view returns (bool)",
    "function getVoteCount(uint256 _electionId) external view returns (uint256)",
    "function getElection(uint256 _electionId) external view returns (uint256 id, uint256 endTime, address admin, bool exists)",
    "function owner() external view returns (address)",
    "event VoteCast(uint256 indexed electionId, bytes32 hashedVote, uint256 timestamp, address indexed voter)",
    "event ElectionCreated(uint256 indexed electionId, uint256 endTime, address indexed admin)",
];

export function Web3Provider({ children }) {
    const [account, setAccount] = useState(null);
    const [provider, setProvider] = useState(null);
    const [signer, setSigner] = useState(null);
    const [contract, setContract] = useState(null);
    const [chainId, setChainId] = useState(null);
    const [connecting, setConnecting] = useState(false);

    const contractAddress = import.meta.env.VITE_CONTRACT_ADDRESS;
    const targetChainId = parseInt(import.meta.env.VITE_CHAIN_ID || "31337");

    /** Connect MetaMask wallet */
    const connectWallet = useCallback(async () => {
        if (!window.ethereum) {
            toast.error("MetaMask is not installed! Please install MetaMask.");
            return null;
        }

        setConnecting(true);
        try {
            // Request accounts
            const accounts = await window.ethereum.request({
                method: "eth_requestAccounts",
            });

            const web3Provider = new ethers.BrowserProvider(window.ethereum);
            const web3Signer = await web3Provider.getSigner();
            const network = await web3Provider.getNetwork();

            setAccount(accounts[0]);
            setProvider(web3Provider);
            setSigner(web3Signer);
            setChainId(Number(network.chainId));

            // Initialize contract
            if (contractAddress && contractAddress !== "YOUR_DEPLOYED_CONTRACT_ADDRESS") {
                const votingContract = new ethers.Contract(
                    contractAddress,
                    CONTRACT_ABI,
                    web3Signer
                );
                setContract(votingContract);
            }

            toast.success("Wallet connected!");
            return accounts[0];
        } catch (error) {
            console.error("Wallet connection error:", error);
            toast.error("Failed to connect wallet");
            return null;
        } finally {
            setConnecting(false);
        }
    }, [contractAddress]);

    /** Disconnect wallet */
    const disconnectWallet = () => {
        setAccount(null);
        setProvider(null);
        setSigner(null);
        setContract(null);
        setChainId(null);
        toast.success("Wallet disconnected");
    };

    /** Cast a vote on-chain */
    const castVote = async (electionId, hashedVote) => {
        if (!contract) throw new Error("Contract not initialized");
        const tx = await contract.castVote(electionId, hashedVote);
        const receipt = await tx.wait();
        return receipt;
    };

    /** Create election on-chain (admin) */
    const createElectionOnChain = async (electionId, endTime) => {
        if (!contract) throw new Error("Contract not initialized");
        const tx = await contract.createElection(electionId, endTime);
        const receipt = await tx.wait();
        return receipt;
    };

    /** Check if a voter has voted */
    const checkIfVoted = async (electionId, voterAddress) => {
        if (!contract) return false;
        return await contract.checkIfVoted(electionId, voterAddress);
    };

    // Listen for account/chain changes
    if (typeof window !== "undefined" && window.ethereum) {
        window.ethereum.on("accountsChanged", (accounts) => {
            if (accounts.length === 0) {
                disconnectWallet();
            } else {
                setAccount(accounts[0]);
                connectWallet();
            }
        });

        window.ethereum.on("chainChanged", () => {
            window.location.reload();
        });
    }

    return (
        <Web3Context.Provider
            value={{
                account,
                provider,
                signer,
                contract,
                chainId,
                connecting,
                targetChainId,
                connectWallet,
                disconnectWallet,
                castVote,
                createElectionOnChain,
                checkIfVoted,
            }}
        >
            {children}
        </Web3Context.Provider>
    );
}

export const useWeb3 = () => useContext(Web3Context);

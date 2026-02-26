# 📦 Setup & Run Guide

## Prerequisites

- **Node.js** v18+ and npm
- **MongoDB** running locally (default: `mongodb://localhost:27017`)
- **MetaMask** browser extension installed
- **Git** (optional)

---

## 🚀 Quick Start

### 1. Clone / Open the project

```bash
cd d:\Documents\Secure_Voting_System
```

### 2. Start Hardhat Local Blockchain

```bash
cd blockchain
npm install
npx hardhat node
```

Keep this terminal **running**. It starts a local Ethereum node at `http://127.0.0.1:8545` with 20 funded test accounts.

### 3. Deploy Smart Contract

In a **new terminal**:

```bash
cd blockchain
npx hardhat run scripts/deploy.js --network localhost
```

**Copy the deployed contract address** and update these `.env` files:

| File                  | Variable               |
|-----------------------|------------------------|
| `backend/.env`        | `CONTRACT_ADDRESS`     |
| `frontend/.env`       | `VITE_CONTRACT_ADDRESS`|

### 4. Start MongoDB

Ensure MongoDB is running:

```bash
mongod
```

Or if using MongoDB as a Windows service, it should already be running.

### 5. Start Backend Server

```bash
cd backend
npm install
npm run dev
```

Backend runs at `http://localhost:5000`.

### 6. Start Frontend Dev Server

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at `http://localhost:5173`.

---

## 🦊 MetaMask Setup (Local Testing)

1. Open MetaMask → **Add Network Manually**
2. Fill in:
   - **Network Name**: Hardhat Local
   - **RPC URL**: `http://127.0.0.1:8545`
   - **Chain ID**: `31337`
   - **Currency Symbol**: ETH
3. Import a test account:
   - From the `npx hardhat node` output, copy any **private key**
   - In MetaMask → Import Account → Paste private key
   - Use Account #0 for Admin (contract owner)
   - Use Accounts #1, #2 etc. for Voters

### Default Hardhat Test Accounts

| Account | Address | Private Key |
|---------|---------|-------------|
| #0 (Admin) | `0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266` | `0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80` |
| #1 (Voter) | `0x70997970C51812dc3A010C7d01b50e0d17dc79C8` | `0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d` |
| #2 (Voter) | `0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC` | `0x5de4111afa1a4b94908f83103eb1f1706367c2e68ca870fc3fb9a804cdab365a` |

---

## 🧪 Testing

### Smart Contract Tests

```bash
cd blockchain
npx hardhat test
```

### Backend Health Check

```bash
curl http://localhost:5000/api/health
```

### Frontend Build

```bash
cd frontend
npm run build
```

---

## 📋 Demo Walkthrough

1. **Register as Admin** at `/register` (select Admin role)
2. **Connect MetaMask** (use Account #0 from Hardhat)
3. **Create Election**: Go to `Admin Dashboard` → `Create Election`
4. **Add 2+ candidates** and deploy to blockchain
5. **Register as Voter** (open incognito/different browser)
6. **Connect MetaMask** with a different account (Account #1)
7. **Cast Vote**: Select candidate → Confirm → Sign MetaMask tx
8. **View Results** at `/results/:electionId`
9. Try voting again → should be **rejected** (double-vote prevention) ✅

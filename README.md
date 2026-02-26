 # 🗳️ Secure Decentralized Voting System

A complete, production-ready decentralized voting system built with **React**, **Express**, **MongoDB**, and **Solidity** on Ethereum. Votes are SHA-256 hashed and stored immutably on the blockchain. No personal data is stored on-chain.

---

## ✨ Features

| Feature | Description |
|---------|-------------|
| **Blockchain Voting** | Votes stored as SHA-256 hashes on Ethereum smart contract |
| **MetaMask Integration** | Wallet-based authentication and transaction signing |
| **Double-Vote Prevention** | On-chain mapping + backend tracking |
| **Role-Based Access** | Admin and Voter roles with JWT authentication |
| **Real-Time Results** | Live charts (bar + pie) powered by Recharts |
| **Dark/Light Theme** | Toggle with system preference detection |
| **Animated UI** | Smooth transitions and micro-animations via Framer Motion |
| **Glassmorphism Design** | Modern card layouts with blur/transparency |
| **Mobile Responsive** | Full mobile support across all pages |

---

## 🧱 Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | React 18, Vite, Tailwind CSS, Framer Motion, Recharts, Web3.js |
| **Backend** | Node.js, Express.js, MongoDB, Mongoose, JWT, bcrypt |
| **Blockchain** | Solidity 0.8.24, Hardhat, Ethers.js |
| **Security** | SHA-256 hashing, RBAC, input validation, CORS |

---

## 📁 Project Structure

```
Secure_Voting_System/
├── blockchain/           # Smart contract + Hardhat
│   ├── contracts/        # VotingSystem.sol
│   ├── scripts/          # Deployment scripts
│   ├── test/             # Contract unit tests
│   └── hardhat.config.js
├── backend/              # Express.js API server
│   ├── config/           # DB connection
│   ├── controllers/      # Business logic (MVC)
│   ├── middleware/       # Auth, roles, validation
│   ├── models/           # Mongoose schemas
│   ├── routes/           # REST API routes
│   └── server.js
├── frontend/             # React + Vite SPA
│   ├── src/
│   │   ├── components/   # Navbar, shared components
│   │   ├── context/      # Auth, Web3, Theme providers
│   │   ├── pages/        # All page components
│   │   ├── services/     # Axios API client
│   │   └── utils/        # Helpers, ABI
│   └── index.html
└── docs/                 # Documentation
    ├── SETUP.md          # Setup & run guide
    ├── API.md            # REST API docs
    ├── ARCHITECTURE.md   # System design
    └── SECURITY.md       # Security analysis
```

---

## 🚀 Quick Start

```bash
# 1. Start blockchain
cd blockchain && npm install && npx hardhat node

# 2. Deploy contract (new terminal)
cd blockchain && npx hardhat run scripts/deploy.js --network localhost

# 3. Update .env files with contract address

# 4. Start backend (new terminal)
cd backend && npm install && npm run dev

# 5. Start frontend (new terminal)
cd frontend && npm install && npm run dev
```

Open `http://localhost:5173` in your browser.

📖 **Full setup guide**: [docs/SETUP.md](docs/SETUP.md)

---

## 📦 Run on Another Device

To run this project on a new machine, follow these steps:

1.  **Prerequisites**: Install [Node.js](https://nodejs.org/) (v18+) and [MetaMask](https://metamask.io/).
2.  **Copy Project**: Transfer the entire `Secure_Voting_System` folder.
3.  **Install & Run**: open 3 terminal windows:

### Terminal 1: Blockchain
```bash
cd blockchain
npm install
npx hardhat node
```
*(Keep this running)*

### Terminal 2: Deploy & Backend
```bash
# Deploy Contract
cd blockchain
npx hardhat run scripts/deploy.js --network localhost
# ⚠️ Copy the address from output and update backend/.env and frontend/.env

# Start Backend
cd ../backend
npm install
npm run dev
```

### Terminal 3: Frontend
```bash
cd frontend
npm install
npm run dev
```

The app will launch at `http://localhost:5173`.

---

## 📡 API Endpoints

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/api/auth/register` | Register user | ❌ |
| POST | `/api/auth/login` | Login | ❌ |
| GET | `/api/auth/me` | Get profile | ✅ |
| GET | `/api/elections` | List elections | ✅ |
| POST | `/api/elections` | Create election | 🔑 Admin |
| PUT | `/api/elections/:id/publish` | Publish to blockchain | 🔑 Admin |
| PUT | `/api/elections/:id/end` | End election | 🔑 Admin |
| POST | `/api/votes/record` | Record blockchain vote | ✅ |
| GET | `/api/results/:id` | Get results | ✅ |

📖 **Full API docs**: [docs/API.md](docs/API.md)

---

## 🔐 Security

- **SHA-256** hashed votes on blockchain
- **bcrypt** (12 rounds) password hashing
- **JWT** token authentication
- **Role-based** access control (ADMIN / VOTER)
- **Double-vote** prevention (on-chain + off-chain)
- **Input validation** on all endpoints
- **No personal data** on blockchain

📖 **Full security analysis**: [docs/SECURITY.md](docs/SECURITY.md)

---

## 📄 License

MIT

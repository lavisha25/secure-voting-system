# 🏗️ Architecture Document

## System Architecture Overview

```
┌────────────────────────────────────────────────────────┐
│                     FRONTEND                           │
│  React 18 + Vite + Tailwind CSS + Framer Motion        │
│  ┌──────────┐  ┌──────────┐  ┌──────────────────────┐  │
│  │ Auth     │  │ Web3     │  │ Theme                │  │
│  │ Context  │  │ Context  │  │ Context              │  │
│  └────┬─────┘  └────┬─────┘  └──────────────────────┘  │
│       │              │                                  │
│  ┌────▼─────┐  ┌────▼──────────────────────────────┐   │
│  │ Axios    │  │ Ethers.js (MetaMask Provider)     │   │
│  │ API      │  │ - castVote()                      │   │
│  │ Service  │  │ - createElection()                │   │
│  └────┬─────┘  └────┬──────────────────────────────┘   │
└───────┼──────────────┼─────────────────────────────────┘
        │              │
        ▼              ▼
┌───────────────┐  ┌─────────────────────────────────────┐
│   BACKEND     │  │        ETHEREUM BLOCKCHAIN           │
│   Express.js  │  │   (Hardhat Local / Testnet)          │
│               │  │                                     │
│  ┌──────────┐ │  │  ┌───────────────────────────────┐  │
│  │ Auth     │ │  │  │   VotingSystem.sol             │  │
│  │ Routes   │ │  │  │   - createElection()           │  │
│  ├──────────┤ │  │  │   - castVote()                 │  │
│  │ Election │ │  │  │   - hasVoted mapping           │  │
│  │ Routes   │ │  │  │   - VoteCast events            │  │
│  ├──────────┤ │  │  └───────────────────────────────┘  │
│  │ Vote     │ │  │                                     │
│  │ Routes   │ │  └─────────────────────────────────────┘
│  ├──────────┤ │
│  │ Result   │ │  ← Reads blockchain events for tallying
│  │ Routes   │ │
│  └────┬─────┘ │
│       │       │
│  ┌────▼─────┐ │
│  │ MongoDB  │ │
│  │ Users    │ │
│  │ Elections│ │
│  │ Cands    │ │
│  └──────────┘ │
└───────────────┘
```

---

## On-Chain / Off-Chain Separation

| Data              | Storage     | Reason                          |
|-------------------|-------------|----------------------------------|
| Vote hashes       | Blockchain  | Immutable, tamper-proof          |
| Vote timestamps   | Blockchain  | Verifiable                       |
| Voter addresses   | Blockchain  | Double-vote prevention           |
| Election metadata | MongoDB     | Flexible, queryable              |
| User accounts     | MongoDB     | Auth, profiles, roles            |
| Candidates        | MongoDB     | CRUD operations                  |
| Passwords         | MongoDB     | bcrypt hashed, never on-chain    |

**Key Rule**: No personal data ever goes on-chain.

---

## Vote Flow

```
1. Voter selects candidate in UI
2. Frontend generates: hash = SHA-256(electionId + candidateId + walletAddress)
3. Frontend calls contract.castVote(electionId, hash) via MetaMask
4. MetaMask prompts user to sign the transaction
5. Smart contract:
   - Validates election exists and is active
   - Checks voter hasn't already voted (hasVoted mapping)
   - Stores hash, timestamp, voter address
   - Emits VoteCast event
6. After tx confirmation, frontend calls backend POST /votes/record
7. Backend marks user as having voted (off-chain tracking)
```

---

## Result Calculation

```
1. Backend receives GET /results/:electionId
2. Reads all VoteCast events from blockchain for that election
3. For each event, tries to match the hash:
   - For each candidate: compute SHA-256(onChainId + candidateId + voterAddress)
   - Compare with the hash stored in the event
   - If match found → increment that candidate's vote count
4. Returns sorted results with percentages
```

**Important**: The backend never stores actual votes. All tallying is done by reading blockchain events.

---

## Security Analysis

### Authentication & Authorization
- **JWT tokens** with configurable expiry (7d default)
- **bcrypt** password hashing with salt rounds = 12
- **Role-based access control**: ADMIN and VOTER roles
- Protected admin routes via `roleCheck` middleware

### Smart Contract Security
- **Double-vote prevention**: `hasVoted[electionId][voter]` mapping
- **Time-based restrictions**: Votes rejected after `endTime`
- **Input validation**: Rejects zero-hash votes
- **Owner access control**: Only owner can create elections
- **Custom errors**: Gas-efficient reverts instead of strings

### Frontend Security
- All inputs sanitized via express-validator
- JWT stored in localStorage (consider httpOnly cookies for production)
- MetaMask wallet signatures for vote authentication
- No secret data in frontend code

### Data Privacy
- Vote content (who voted for whom) is SHA-256 hashed
- Only the hash is stored on-chain
- Hash can only be reverse-matched if you know all 3 inputs
- No personal data on blockchain

---

## Gas Cost Considerations

| Operation         | Estimated Gas | Notes                        |
|-------------------|---------------|-------------------------------|
| createElection    | ~70,000       | One-time per election         |
| castVote          | ~80,000       | Per voter, stores hash + bool |
| checkIfVoted      | ~25,000       | View function, free off-chain |

**Optimizations applied**:
- Custom errors instead of `require` strings (saves ~200 gas per revert)
- Optimizer enabled with 200 runs
- Minimal on-chain storage (only hash + timestamp + address)

---

## Scalability Notes

### Current Limitations
- Single contract for all elections
- On-chain storage grows with each vote
- Result calculation reads all events (O(n) per election)

### Scaling Strategies
1. **Deploy per-election contracts** for isolation
2. **Use Layer 2** (Polygon, Arbitrum) for lower gas costs
3. **IPFS** for large election metadata / candidate images
4. **Event indexing** via The Graph for faster result queries
5. **Caching** blockchain results in Redis for repeated queries
6. **Batch event reading** with pagination for large elections

### Production Recommendations
- Deploy to Polygon/Arbitrum for 100x lower gas fees
- Use proper secret management (AWS Secrets Manager / Vault)
- Implement rate limiting on API
- Add HTTPS/TLS termination
- Set up MongoDB replica set for high availability
- Add comprehensive logging and monitoring

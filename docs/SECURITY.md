# 🔐 Security Analysis

## Threat Model

### 1. Double Voting Prevention
- **On-chain**: `hasVoted[electionId][voter]` mapping rejects second votes at the Solidity level
- **Off-chain**: Backend tracks `votedElections` array per user
- **Result**: Even if backend is compromised, blockchain prevents double votes

### 2. Vote Tampering
- Votes are SHA-256 hashed before going on-chain
- Hash formula: `SHA-256(electionId + candidateId + walletAddress)`
- Once mined, blockchain data is immutable
- No central authority can modify results

### 3. Identity Verification
- MetaMask wallet signature = cryptographic proof of identity
- JWT auth for off-chain operations
- bcrypt (12 rounds) for password storage
- Email + wallet dual-identity system

### 4. Admin Impersonation
- Role-based middleware (`roleCheck`) on all admin routes
- Contract level: only `owner` can create elections
- JWT cannot be forged without `JWT_SECRET`

### 5. Smart Contract Attacks
- **Reentrancy**: Not applicable (no external calls / no ETH transfers)
- **Integer overflow**: Solidity 0.8.24 has built-in overflow checks
- **Front-running**: Vote hash doesn't reveal candidate choice until matched
- **Timestamp manipulation**: Minor risk (~15s), acceptable for elections

---

## Mitigation Summary

| Threat | Mitigation |
|--------|------------|
| Double voting | Blockchain mapping + backend tracking |
| Vote tampering | SHA-256 hashing + blockchain immutability |
| Unauthorized access | JWT + role-based access control |
| Password theft | bcrypt (12 rounds) |
| Contract exploits | Gas-optimized, minimal attack surface |
| Input injection | express-validator sanitization |
| XSS | React's built-in escaping |
| CORS attacks | Whitelist-based CORS policy |

---

## Recommendations for Production

1. Use **httpOnly cookies** instead of localStorage for JWT
2. Implement **rate limiting** (express-rate-limit)
3. Add **CAPTCHA** on registration
4. Deploy contract to **audited testnet** before mainnet
5. Use **hardware wallet** for admin contract operations
6. Enable **2FA** for admin accounts
7. Implement **audit logging** for all admin actions

# 📡 API Documentation

**Base URL**: `http://localhost:5000/api`

All authenticated endpoints require `Authorization: Bearer <JWT_TOKEN>` header.

---

## Auth Routes

### POST `/auth/register`
Register a new user.

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "VOTER"
}
```

**Response:** `201 Created`
```json
{
  "success": true,
  "data": { "token": "jwt...", "user": { "id", "name", "email", "role" } }
}
```

---

### POST `/auth/login`
Login and receive JWT.

**Body:**
```json
{ "email": "john@example.com", "password": "password123" }
```

**Response:** `200 OK` — Same as register.

---

### GET `/auth/me` 🔒
Get current user profile.

### PUT `/auth/wallet` 🔒
Link wallet address: `{ "walletAddress": "0x..." }`

---

## Election Routes

### GET `/elections` 🔒
List all elections. Query param: `?status=active|draft|ended`

### GET `/elections/:id` 🔒
Get single election with candidates.

### POST `/elections` 🔒 ADMIN
Create election.

**Body:**
```json
{
  "title": "Student President 2026",
  "description": "Annual student body election",
  "startTime": "2026-01-01T00:00:00Z",
  "endTime": "2026-01-31T23:59:59Z"
}
```

### PUT `/elections/:id` 🔒 ADMIN
Update a draft election.

### PUT `/elections/:id/publish` 🔒 ADMIN
Publish election. Body: `{ "onChainId": 12345 }`

### PUT `/elections/:id/end` 🔒 ADMIN
End an active election.

### DELETE `/elections/:id` 🔒 ADMIN
Delete a draft election.

---

## Candidate Routes

### GET `/elections/:electionId/candidates` 🔒
List candidates for an election.

### POST `/elections/:electionId/candidates` 🔒 ADMIN
Add candidate. Body: `{ "name": "Alice", "party": "Unity", "description": "..." }`

### DELETE `/elections/:electionId/candidates/:candidateId` 🔒 ADMIN
Remove candidate from draft election.

---

## Vote Routes

### POST `/votes/record` 🔒
Record vote after blockchain tx. Body: `{ "electionId": "...", "txHash": "0x..." }`

### GET `/votes/status/:electionId` 🔒
Check if current user has voted.

### GET `/votes/my-votes` 🔒
Get all elections the user has voted in.

---

## Result Routes

### GET `/results/:electionId` 🔒
Calculate results from blockchain events. Returns candidates sorted by vote count.

**Response:**
```json
{
  "success": true,
  "data": {
    "election": { "id", "title", "status", "totalVotes" },
    "candidates": [
      { "id", "name", "party", "votes": 5, "percentage": "50.00" }
    ]
  }
}
```

---

## Health Check

### GET `/health`
Returns API status. No auth required.

---

### Legend
- 🔒 = Requires JWT authentication
- ADMIN = Requires ADMIN role

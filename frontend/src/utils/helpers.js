/**
 * Generate SHA-256 hash for vote verification.
 * hash = SHA256(electionId + candidateId + walletAddress)
 */
export async function generateVoteHash(electionId, candidateId, walletAddress) {
    const data = `${electionId}-${candidateId}-${walletAddress.toLowerCase()}`;
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    const hashBuffer = await crypto.subtle.digest("SHA-256", dataBuffer);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
    return "0x" + hashHex;
}

/**
 * Format wallet address for display.
 * e.g. 0x1234...5678
 */
export function formatAddress(address) {
    if (!address) return "";
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Format date for display.
 */
export function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
}

/**
 * Get status badge color.
 */
export function getStatusColor(status) {
    switch (status) {
        case "draft":
            return "bg-gray-500";
        case "active":
            return "bg-green-500";
        case "ended":
            return "bg-red-500";
        case "published":
            return "bg-blue-500";
        default:
            return "bg-gray-500";
    }
}

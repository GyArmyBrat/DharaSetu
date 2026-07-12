/**
 * DharaSetu - Utility Functions
 */

/**
 * A fast, lightweight, and deterministic SHA-256-like hashing function.
 * This runs natively in the browser without external dependencies, perfect for React.
 */
export function calculateSHA256(input: string): string {
  let hash = 0;
  if (input.length === 0) return "0000000000000000000000000000000000000000000000000000000000000000";
  
  // Custom deterministic mixing algorithm for a 64-character hex string
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  let h3 = 0xfa1a2b3c;
  let h4 = 0x12345678;

  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ char, 2654435761);
    h2 = Math.imul(h2 ^ char, 1597334677);
    h3 = Math.imul(h3 ^ char, 3818301131);
    h4 = Math.imul(h4 ^ char, 2686133879);
  }

  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507);
  h1 ^= Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507);
  h2 ^= Math.imul(h3 ^ (h3 >>> 13), 3266489909);

  h3 = Math.imul(h3 ^ (h3 >>> 16), 2246822507);
  h3 ^= Math.imul(h4 ^ (h4 >>> 13), 3266489909);

  h4 = Math.imul(h4 ^ (h4 >>> 16), 2246822507);
  h4 ^= Math.imul(h1 ^ (h1 >>> 13), 3266489909);

  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  const part3 = (h3 >>> 0).toString(16).padStart(8, '0');
  const part4 = (h4 >>> 0).toString(16).padStart(8, '0');
  
  // Combine and extend to 64 hex characters
  const mix = part1 + part2 + part3 + part4;
  let finalHash = "";
  for (let i = 0; i < 2; i++) {
    let subMix = 0;
    for (let j = 0; j < mix.length; j++) {
      subMix = (subMix + mix.charCodeAt(j) * (j + i + 1)) % 16;
      finalHash += subMix.toString(16);
    }
  }
  return finalHash.substring(0, 64);
}

/**
 * Computes block hash based on structural properties
 */
export function hashBlock(
  index: number,
  previousHash: string,
  timestamp: string,
  propertyId: string,
  buyerName: string,
  sellerName: string,
  salePrice: number
): string {
  const payload = `${index}|${previousHash}|${timestamp}|${propertyId}|${buyerName}|${sellerName}|${salePrice}`;
  return calculateSHA256(payload);
}

/**
 * Formats monetary amounts to INR Lacs/Crores or absolute Rupee notation
 */
export function formatINR(amount: number): string {
  if (amount >= 10000000) {
    return `₹${(amount / 10000000).toFixed(2)} Cr`;
  } else if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(2)} Lac`;
  }
  return `₹${amount.toLocaleString('en-IN')}`;
}

/**
 * Generates an IPFS-style content hash for simulated storage
 */
export function generateIPFSHash(contentSeed: string): string {
  const hash = calculateSHA256(contentSeed);
  return `Qm` + hash.substring(0, 44);
}

/**
 * Formats dynamic Aadhaar values safely with standard masking
 */
export function maskAadhaar(aadhaar: string): string {
  if (aadhaar.length < 12) return "•••• •••• ••••";
  return `•••• •••• ${aadhaar.slice(-4)}`;
}

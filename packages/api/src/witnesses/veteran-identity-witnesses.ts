// ============================================================================
// Witness implementations for veteran-identity.compact
// These functions supply private data to Compact circuits.
// They run entirely on the user's machine — data never leaves the client.
// ============================================================================

import type { VeteranPrivateData } from '../types';

/**
 * Creates witness function implementations bound to specific veteran data.
 * The returned object keys must match the witness function names
 * declared in veteran-identity.compact exactly.
 */
export function createVeteranIdentityWitnesses(privateData: VeteranPrivateData) {
  return {
    localSecretKey: () => privateData.secretKey,
    localServiceBranch: () => BigInt(privateData.serviceBranch),
    localRank: () => BigInt(privateData.rank),
    localDischargeStatus: () => BigInt(privateData.dischargeStatus),
    localServiceStartDate: () => privateData.serviceStartDate,
    localServiceEndDate: () => privateData.serviceEndDate,
    localRandomness: () => privateData.randomness,
  };
}

/**
 * Creates minimal witnesses for proof-only operations
 * (where only the secret key is needed).
 */
export function createMinimalVeteranWitnesses(secretKey: Uint8Array) {
  return {
    localSecretKey: () => secretKey,
    localServiceBranch: () => BigInt(0),
    localRank: () => BigInt(0),
    localDischargeStatus: () => BigInt(0),
    localServiceStartDate: () => BigInt(0),
    localServiceEndDate: () => BigInt(0),
    localRandomness: () => new Uint8Array(32),
  };
}

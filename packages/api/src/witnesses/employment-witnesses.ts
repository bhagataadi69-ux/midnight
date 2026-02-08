// ============================================================================
// Witness implementations for employment.compact
// ============================================================================

import type { EmploymentPrivateData } from '../types';

/**
 * Creates witness function implementations for employment contract circuits.
 * Keys match witness function names in employment.compact.
 */
export function createEmploymentWitnesses(privateData: EmploymentPrivateData) {
  return {
    localSecretKey: () => privateData.secretKey,
    localServiceBranch: () => BigInt(privateData.serviceBranch),
    localRank: () => BigInt(privateData.rank),
    localDischargeStatus: () => BigInt(privateData.dischargeStatus),
    localMosCode: () => privateData.mosCode,
    localSecurityClearance: () => BigInt(privateData.securityClearance),
    localEmploymentRandomness: () => privateData.randomness,
  };
}

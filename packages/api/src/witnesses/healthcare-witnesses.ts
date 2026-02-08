// ============================================================================
// Witness implementations for healthcare.compact
// ============================================================================

import type { HealthcarePrivateData } from '../types';

/**
 * Creates witness function implementations for healthcare contract circuits.
 * Keys match witness function names in healthcare.compact.
 */
export function createHealthcareWitnesses(privateData: HealthcarePrivateData) {
  return {
    localSecretKey: () => privateData.secretKey,
    localEligibilityTier: () => BigInt(privateData.eligibilityTier),
    localDisabilityRating: () => BigInt(privateData.disabilityRating),
    localServiceConnected: () => BigInt(privateData.serviceConnected ? 1 : 0),
    localCombatVeteran: () => BigInt(privateData.combatVeteran ? 1 : 0),
    localHealthcareRandomness: () => privateData.randomness,
  };
}

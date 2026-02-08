// ============================================================================
// Witness implementations for education.compact
// ============================================================================

import type { EducationPrivateData } from '../types';

/**
 * Creates witness function implementations for education contract circuits.
 * Keys match witness function names in education.compact.
 */
export function createEducationWitnesses(privateData: EducationPrivateData) {
  return {
    localSecretKey: () => privateData.secretKey,
    localGiBillChapter: () => BigInt(privateData.giBillChapter),
    localEligibilityPercentage: () => BigInt(privateData.eligibilityPercentage),
    localTotalMonthsEntitled: () => BigInt(privateData.totalMonthsEntitled),
    localMonthsUsed: () => BigInt(privateData.monthsUsed),
    localServiceDays: () => BigInt(privateData.serviceDays),
    localEducationRandomness: () => privateData.randomness,
  };
}

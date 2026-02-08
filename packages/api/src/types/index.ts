// ============================================================================
// Shared Types for VeteranSupport
// ============================================================================

// --- Enum mappings (match Compact contract enum ordinals) ---

export enum ServiceBranch {
  ARMY = 0,
  NAVY = 1,
  AIR_FORCE = 2,
  MARINES = 3,
  COAST_GUARD = 4,
  SPACE_FORCE = 5,
}

export enum DischargeStatus {
  HONORABLE = 0,
  GENERAL = 1,
  OTHER_THAN_HONORABLE = 2,
  BAD_CONDUCT = 3,
  DISHONORABLE = 4,
}

export enum RankCategory {
  ENLISTED = 0,
  NCO = 1,
  WARRANT_OFFICER = 2,
  COMMISSIONED_OFFICER = 3,
}

export enum HealthcareEligibilityTier {
  PRIORITY_1 = 0,
  PRIORITY_2 = 1,
  PRIORITY_3 = 2,
  PRIORITY_4 = 3,
  PRIORITY_5 = 4,
  PRIORITY_6 = 5,
  PRIORITY_7 = 6,
  PRIORITY_8 = 7,
}

export enum GiBillChapter {
  CHAPTER_30 = 0,
  CHAPTER_31 = 1,
  CHAPTER_33 = 2,
  CHAPTER_35 = 3,
  CHAPTER_1606 = 4,
}

export enum VerificationLevel {
  BASIC = 0,
  STANDARD = 1,
  ENHANCED = 2,
  FULL = 3,
}

export enum SecurityClearanceLevel {
  NONE = 0,
  CONFIDENTIAL = 1,
  SECRET = 2,
  TOP_SECRET = 3,
  TOP_SECRET_SCI = 4,
}

// --- Private data interfaces (held locally by veteran) ---

export interface VeteranPrivateData {
  secretKey: Uint8Array;        // 32 bytes
  serviceBranch: ServiceBranch;
  rank: RankCategory;
  dischargeStatus: DischargeStatus;
  serviceStartDate: bigint;     // Unix timestamp (days since epoch)
  serviceEndDate: bigint;
  randomness: Uint8Array;       // 32 bytes for commitment blinding
}

export interface HealthcarePrivateData {
  secretKey: Uint8Array;
  eligibilityTier: HealthcareEligibilityTier;
  disabilityRating: number;     // 0-100
  serviceConnected: boolean;
  combatVeteran: boolean;
  randomness: Uint8Array;
}

export interface EducationPrivateData {
  secretKey: Uint8Array;
  giBillChapter: GiBillChapter;
  eligibilityPercentage: number;  // 0-100
  totalMonthsEntitled: number;
  monthsUsed: number;
  serviceDays: number;
  randomness: Uint8Array;
}

export interface EmploymentPrivateData {
  secretKey: Uint8Array;
  serviceBranch: ServiceBranch;
  rank: RankCategory;
  dischargeStatus: DischargeStatus;
  mosCode: Uint8Array;            // 32 bytes - Military Occupational Specialty
  securityClearance: SecurityClearanceLevel;
  randomness: Uint8Array;
}

// --- Proof result types ---

export interface ProofResult {
  txHash: string;
  success: boolean;
}

export interface DisclosureResult extends ProofResult {
  veteranId: string;
  disclosedFields: Record<string, unknown>;
}

// --- Contract address configuration ---

export interface ContractAddresses {
  veteranIdentity: string;
  healthcare: string;
  education: string;
  employment: string;
}

// --- Display label maps ---

export const SERVICE_BRANCH_LABELS: Record<ServiceBranch, string> = {
  [ServiceBranch.ARMY]: 'U.S. Army',
  [ServiceBranch.NAVY]: 'U.S. Navy',
  [ServiceBranch.AIR_FORCE]: 'U.S. Air Force',
  [ServiceBranch.MARINES]: 'U.S. Marines',
  [ServiceBranch.COAST_GUARD]: 'U.S. Coast Guard',
  [ServiceBranch.SPACE_FORCE]: 'U.S. Space Force',
};

export const DISCHARGE_STATUS_LABELS: Record<DischargeStatus, string> = {
  [DischargeStatus.HONORABLE]: 'Honorable',
  [DischargeStatus.GENERAL]: 'General (Under Honorable Conditions)',
  [DischargeStatus.OTHER_THAN_HONORABLE]: 'Other Than Honorable',
  [DischargeStatus.BAD_CONDUCT]: 'Bad Conduct',
  [DischargeStatus.DISHONORABLE]: 'Dishonorable',
};

export const RANK_CATEGORY_LABELS: Record<RankCategory, string> = {
  [RankCategory.ENLISTED]: 'Enlisted',
  [RankCategory.NCO]: 'Non-Commissioned Officer',
  [RankCategory.WARRANT_OFFICER]: 'Warrant Officer',
  [RankCategory.COMMISSIONED_OFFICER]: 'Commissioned Officer',
};

export const GI_BILL_CHAPTER_LABELS: Record<GiBillChapter, string> = {
  [GiBillChapter.CHAPTER_30]: 'Chapter 30 - Montgomery GI Bill (Active Duty)',
  [GiBillChapter.CHAPTER_31]: 'Chapter 31 - Veteran Readiness & Employment',
  [GiBillChapter.CHAPTER_33]: 'Chapter 33 - Post-9/11 GI Bill',
  [GiBillChapter.CHAPTER_35]: 'Chapter 35 - Survivors\' & Dependents\' Assistance',
  [GiBillChapter.CHAPTER_1606]: 'Chapter 1606 - Montgomery GI Bill (Selected Reserve)',
};

export const HEALTHCARE_TIER_LABELS: Record<HealthcareEligibilityTier, string> = {
  [HealthcareEligibilityTier.PRIORITY_1]: 'Priority 1 - Service-Connected 50%+',
  [HealthcareEligibilityTier.PRIORITY_2]: 'Priority 2 - Service-Connected 30-40%',
  [HealthcareEligibilityTier.PRIORITY_3]: 'Priority 3 - Former POW / Purple Heart',
  [HealthcareEligibilityTier.PRIORITY_4]: 'Priority 4 - Aid & Attendance',
  [HealthcareEligibilityTier.PRIORITY_5]: 'Priority 5 - Low Income',
  [HealthcareEligibilityTier.PRIORITY_6]: 'Priority 6 - Compensable 0%',
  [HealthcareEligibilityTier.PRIORITY_7]: 'Priority 7 - Non-Compensable 0%',
  [HealthcareEligibilityTier.PRIORITY_8]: 'Priority 8 - Higher Income',
};

export const CLEARANCE_LABELS: Record<SecurityClearanceLevel, string> = {
  [SecurityClearanceLevel.NONE]: 'None',
  [SecurityClearanceLevel.CONFIDENTIAL]: 'Confidential',
  [SecurityClearanceLevel.SECRET]: 'Secret',
  [SecurityClearanceLevel.TOP_SECRET]: 'Top Secret',
  [SecurityClearanceLevel.TOP_SECRET_SCI]: 'Top Secret / SCI',
};

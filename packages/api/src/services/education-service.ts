// ============================================================================
// Education Service
// Wraps the deployed education contract for frontend consumption.
// ============================================================================

import { findDeployedContract } from '@midnight-ntwrk/midnight-js-contracts';
import { createEducationWitnesses } from '../witnesses/education-witnesses';
import type { AppProviders } from '../providers';
import type { EducationPrivateData, ProofResult, DisclosureResult } from '../types';

export class EducationService {
  private providers: AppProviders;
  private contractAddress: string;
  private contract: any = null;

  constructor(providers: AppProviders, contractAddress: string) {
    this.providers = providers;
    this.contractAddress = contractAddress;
  }

  async initialize(): Promise<void> {
    this.contract = await findDeployedContract(this.providers, {
      contractAddress: this.contractAddress,
    });
  }

  /** Register education benefit credentials */
  async registerEducationBenefits(privateData: EducationPrivateData): Promise<ProofResult> {
    this.ensureInitialized();
    const witnesses = createEducationWitnesses(privateData);
    const result = await this.contract.callTx.registerEducationBenefits(witnesses);
    return { txHash: result.txHash, success: true };
  }

  /** Prove GI Bill eligibility (has remaining months) */
  async proveGiBillEligible(privateData: EducationPrivateData): Promise<ProofResult> {
    this.ensureInitialized();
    const witnesses = createEducationWitnesses(privateData);
    const result = await this.contract.callTx.proveGiBillEligible(witnesses);
    return { txHash: result.txHash, success: true };
  }

  /** Disclose GI Bill chapter to institution */
  async discloseGiBillChapter(privateData: EducationPrivateData): Promise<DisclosureResult> {
    this.ensureInitialized();
    const witnesses = createEducationWitnesses(privateData);
    const result = await this.contract.callTx.discloseGiBillChapter(witnesses);
    return {
      txHash: result.txHash,
      success: true,
      veteranId: result.data?.[0]?.toString() || '',
      disclosedFields: { giBillChapter: Number(result.data?.[1] || 0) },
    };
  }

  /** Prove remaining months >= requested amount */
  async proveRemainingMonths(
    privateData: EducationPrivateData,
    requestedMonths: number
  ): Promise<ProofResult> {
    this.ensureInitialized();
    const witnesses = createEducationWitnesses(privateData);
    const result = await this.contract.callTx.proveRemainingMonths(
      witnesses,
      BigInt(requestedMonths)
    );
    return { txHash: result.txHash, success: true };
  }

  /** Prove minimum eligibility percentage (discloses actual %) */
  async proveMinEligibilityPercentage(
    privateData: EducationPrivateData,
    minPct: number
  ): Promise<DisclosureResult> {
    this.ensureInitialized();
    const witnesses = createEducationWitnesses(privateData);
    const result = await this.contract.callTx.proveMinEligibilityPercentage(
      witnesses,
      BigInt(minPct)
    );
    return {
      txHash: result.txHash,
      success: true,
      veteranId: result.data?.[0]?.toString() || '',
      disclosedFields: { eligibilityPercentage: Number(result.data?.[1] || 0) },
    };
  }

  /** Prove minimum active duty service days */
  async proveMinServiceDays(
    privateData: EducationPrivateData,
    minDays: number
  ): Promise<ProofResult> {
    this.ensureInitialized();
    const witnesses = createEducationWitnesses(privateData);
    const result = await this.contract.callTx.proveMinServiceDays(
      witnesses,
      BigInt(minDays)
    );
    return { txHash: result.txHash, success: true };
  }

  private ensureInitialized(): void {
    if (!this.contract) {
      throw new Error('EducationService not initialized. Call initialize() first.');
    }
  }
}

// ============================================================================
// Healthcare Service
// Wraps the deployed healthcare contract for frontend consumption.
// ============================================================================

import { findDeployedContract } from '@midnight-ntwrk/midnight-js-contracts';
import { createHealthcareWitnesses } from '../witnesses/healthcare-witnesses';
import type { AppProviders } from '../providers';
import type { HealthcarePrivateData, ProofResult, DisclosureResult } from '../types';

export class HealthcareService {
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

  /** Register healthcare eligibility credentials */
  async registerHealthcareEligibility(privateData: HealthcarePrivateData): Promise<ProofResult> {
    this.ensureInitialized();
    const witnesses = createHealthcareWitnesses(privateData);
    const result = await this.contract.callTx.registerHealthcareEligibility(witnesses);
    return { txHash: result.txHash, success: true };
  }

  /** Prove healthcare eligibility (no details revealed) */
  async proveHealthcareEligible(privateData: HealthcarePrivateData): Promise<ProofResult> {
    this.ensureInitialized();
    const witnesses = createHealthcareWitnesses(privateData);
    const result = await this.contract.callTx.proveHealthcareEligible(witnesses);
    return { txHash: result.txHash, success: true };
  }

  /** Prove eligibility tier is at or above threshold */
  async proveMinEligibilityTier(
    privateData: HealthcarePrivateData,
    maxTierValue: number
  ): Promise<DisclosureResult> {
    this.ensureInitialized();
    const witnesses = createHealthcareWitnesses(privateData);
    const result = await this.contract.callTx.proveMinEligibilityTier(
      witnesses,
      BigInt(maxTierValue)
    );
    return {
      txHash: result.txHash,
      success: true,
      veteranId: result.data?.[0]?.toString() || '',
      disclosedFields: { maxTierValue },
    };
  }

  /** Prove service-connected disability */
  async proveServiceConnectedDisability(
    privateData: HealthcarePrivateData
  ): Promise<DisclosureResult> {
    this.ensureInitialized();
    const witnesses = createHealthcareWitnesses(privateData);
    const result = await this.contract.callTx.proveServiceConnectedDisability(witnesses);
    return {
      txHash: result.txHash,
      success: true,
      veteranId: result.data?.[0]?.toString() || '',
      disclosedFields: { serviceConnected: true },
    };
  }

  /** Prove minimum disability rating */
  async proveMinDisabilityRating(
    privateData: HealthcarePrivateData,
    minRating: number
  ): Promise<ProofResult> {
    this.ensureInitialized();
    const witnesses = createHealthcareWitnesses(privateData);
    const result = await this.contract.callTx.proveMinDisabilityRating(
      witnesses,
      BigInt(minRating)
    );
    return { txHash: result.txHash, success: true };
  }

  /** Prove combat veteran status */
  async proveCombatVeteran(privateData: HealthcarePrivateData): Promise<DisclosureResult> {
    this.ensureInitialized();
    const witnesses = createHealthcareWitnesses(privateData);
    const result = await this.contract.callTx.proveCombatVeteran(witnesses);
    return {
      txHash: result.txHash,
      success: true,
      veteranId: result.data?.[0]?.toString() || '',
      disclosedFields: { combatVeteran: true },
    };
  }

  private ensureInitialized(): void {
    if (!this.contract) {
      throw new Error('HealthcareService not initialized. Call initialize() first.');
    }
  }
}

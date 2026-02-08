// ============================================================================
// Employment Service
// Wraps the deployed employment contract for frontend consumption.
// ============================================================================

import { findDeployedContract } from '@midnight-ntwrk/midnight-js-contracts';
import { createEmploymentWitnesses } from '../witnesses/employment-witnesses';
import type { AppProviders } from '../providers';
import type { EmploymentPrivateData, ProofResult, DisclosureResult } from '../types';

export class EmploymentService {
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

  /** Register employment-relevant credentials */
  async registerEmploymentCredentials(privateData: EmploymentPrivateData): Promise<ProofResult> {
    this.ensureInitialized();
    const witnesses = createEmploymentWitnesses(privateData);
    const result = await this.contract.callTx.registerEmploymentCredentials(witnesses);
    return { txHash: result.txHash, success: true };
  }

  /** Basic veteran proof for employer */
  async proveVeteranForEmployer(secretKey: Uint8Array): Promise<ProofResult> {
    this.ensureInitialized();
    const witnesses = { localSecretKey: () => secretKey };
    const result = await this.contract.callTx.proveVeteranForEmployer(witnesses);
    return { txHash: result.txHash, success: true };
  }

  /** Prove honorable discharge */
  async proveHonorableDischarge(privateData: EmploymentPrivateData): Promise<DisclosureResult> {
    this.ensureInitialized();
    const witnesses = createEmploymentWitnesses(privateData);
    const result = await this.contract.callTx.proveHonorableDischarge(witnesses);
    return {
      txHash: result.txHash,
      success: true,
      veteranId: result.data?.[0]?.toString() || '',
      disclosedFields: { dischargeStatus: Number(result.data?.[1] || 0) },
    };
  }

  /** Disclose branch and rank for targeted hiring */
  async discloseBranchAndRank(privateData: EmploymentPrivateData): Promise<DisclosureResult> {
    this.ensureInitialized();
    const witnesses = createEmploymentWitnesses(privateData);
    const result = await this.contract.callTx.discloseBranchAndRank(witnesses);
    return {
      txHash: result.txHash,
      success: true,
      veteranId: result.data?.[0]?.toString() || '',
      disclosedFields: {
        serviceBranch: Number(result.data?.[1] || 0),
        rank: Number(result.data?.[2] || 0),
      },
    };
  }

  /** Prove minimum security clearance level */
  async proveMinClearanceLevel(
    privateData: EmploymentPrivateData,
    minLevel: number
  ): Promise<ProofResult> {
    this.ensureInitialized();
    const witnesses = createEmploymentWitnesses(privateData);
    const result = await this.contract.callTx.proveMinClearanceLevel(
      witnesses,
      BigInt(minLevel)
    );
    return { txHash: result.txHash, success: true };
  }

  /** Record a completed verification on-chain */
  async recordVerification(
    privateData: EmploymentPrivateData,
    employerId: Uint8Array,
    level: number
  ): Promise<ProofResult> {
    this.ensureInitialized();
    const witnesses = createEmploymentWitnesses(privateData);
    const result = await this.contract.callTx.recordVerification(
      witnesses,
      employerId,
      BigInt(level)
    );
    return { txHash: result.txHash, success: true };
  }

  /** Disclose service branch only */
  async discloseServiceBranch(privateData: EmploymentPrivateData): Promise<DisclosureResult> {
    this.ensureInitialized();
    const witnesses = createEmploymentWitnesses(privateData);
    const result = await this.contract.callTx.discloseServiceBranch(witnesses);
    return {
      txHash: result.txHash,
      success: true,
      veteranId: result.data?.[0]?.toString() || '',
      disclosedFields: { serviceBranch: Number(result.data?.[1] || 0) },
    };
  }

  private ensureInitialized(): void {
    if (!this.contract) {
      throw new Error('EmploymentService not initialized. Call initialize() first.');
    }
  }
}

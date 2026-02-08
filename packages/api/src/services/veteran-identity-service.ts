// ============================================================================
// VeteranIdentity Service
// Wraps the deployed veteran-identity contract for frontend consumption.
// ============================================================================

import { findDeployedContract } from '@midnight-ntwrk/midnight-js-contracts';
import { createVeteranIdentityWitnesses } from '../witnesses/veteran-identity-witnesses';
import type { AppProviders } from '../providers';
import type { VeteranPrivateData, ProofResult, DisclosureResult } from '../types';

export class VeteranIdentityService {
  private providers: AppProviders;
  private contractAddress: string;
  private contract: any = null;

  constructor(providers: AppProviders, contractAddress: string) {
    this.providers = providers;
    this.contractAddress = contractAddress;
  }

  /** Connect to deployed contract via indexer */
  async initialize(): Promise<void> {
    this.contract = await findDeployedContract(this.providers, {
      contractAddress: this.contractAddress,
    });
  }

  /** Register veteran credentials on-chain */
  async registerVeteran(privateData: VeteranPrivateData): Promise<ProofResult> {
    this.ensureInitialized();
    const witnesses = createVeteranIdentityWitnesses(privateData);
    const result = await this.contract.callTx.registerVeteran(witnesses);
    return { txHash: result.txHash, success: true };
  }

  /** Prove veteran status (no data revealed) */
  async proveVeteranStatus(secretKey: Uint8Array): Promise<ProofResult> {
    this.ensureInitialized();
    const witnesses = { localSecretKey: () => secretKey };
    const result = await this.contract.callTx.proveVeteranStatus(witnesses);
    return { txHash: result.txHash, success: true };
  }

  /** Selectively disclose service branch */
  async discloseServiceBranch(privateData: VeteranPrivateData): Promise<DisclosureResult> {
    this.ensureInitialized();
    const witnesses = createVeteranIdentityWitnesses(privateData);
    const result = await this.contract.callTx.discloseServiceBranch(witnesses);
    return {
      txHash: result.txHash,
      success: true,
      veteranId: result.data?.[0]?.toString() || '',
      disclosedFields: { serviceBranch: Number(result.data?.[1] || 0) },
    };
  }

  /** Selectively disclose discharge status */
  async discloseDischargeStatus(privateData: VeteranPrivateData): Promise<DisclosureResult> {
    this.ensureInitialized();
    const witnesses = createVeteranIdentityWitnesses(privateData);
    const result = await this.contract.callTx.discloseDischargeStatus(witnesses);
    return {
      txHash: result.txHash,
      success: true,
      veteranId: result.data?.[0]?.toString() || '',
      disclosedFields: { dischargeStatus: Number(result.data?.[1] || 0) },
    };
  }

  /** Selectively disclose rank category */
  async discloseRankCategory(privateData: VeteranPrivateData): Promise<DisclosureResult> {
    this.ensureInitialized();
    const witnesses = createVeteranIdentityWitnesses(privateData);
    const result = await this.contract.callTx.discloseRankCategory(witnesses);
    return {
      txHash: result.txHash,
      success: true,
      veteranId: result.data?.[0]?.toString() || '',
      disclosedFields: { rankCategory: Number(result.data?.[1] || 0) },
    };
  }

  /** Prove minimum service duration without revealing dates */
  async proveMinServiceDuration(
    privateData: VeteranPrivateData,
    minYears: number
  ): Promise<ProofResult> {
    this.ensureInitialized();
    const witnesses = createVeteranIdentityWitnesses(privateData);
    const result = await this.contract.callTx.proveMinServiceDuration(
      witnesses,
      BigInt(minYears)
    );
    return { txHash: result.txHash, success: true };
  }

  /** Query on-chain veteran count */
  async getVeteranCount(): Promise<number> {
    this.ensureInitialized();
    const state = await this.contract.state();
    return Number(state.veteranCount || 0);
  }

  private ensureInitialized(): void {
    if (!this.contract) {
      throw new Error('VeteranIdentityService not initialized. Call initialize() first.');
    }
  }
}

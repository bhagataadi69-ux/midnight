// ============================================================================
// Midnight Provider Setup
// Bridges Lace wallet, proof server, and indexer into a unified provider set.
// Every contract interaction flows through these providers.
// ============================================================================

import type { MidnightConfig } from './config';

/** Service URI configuration from Lace wallet */
export interface ServiceUriConfig {
  indexerUri: string;
  indexerWsUri?: string;
  proverServerUri?: string;
  substrateNodeUri?: string;
  networkId: string;
}

/** Wallet API shape from Lace DApp connector (ConnectedAPI) */
export interface LaceWalletAPI {
  balanceUnsealedTransaction: (tx: string) => Promise<{ tx: string }>;
  balanceSealedTransaction: (tx: string) => Promise<{ tx: string }>;
  submitTransaction: (tx: string) => Promise<void>;
  getUnshieldedAddress: () => Promise<{ unshieldedAddress: string }>;
  getShieldedAddresses: () => Promise<{ shieldedAddress: string; shieldedCoinPublicKey: string; shieldedEncryptionPublicKey: string }>;
  getUnshieldedBalances: () => Promise<Record<string, bigint>>;
  getShieldedBalances: () => Promise<Record<string, bigint>>;
  getDustBalance: () => Promise<{ cap: bigint; balance: bigint }>;
  getDustAddress: () => Promise<{ dustAddress: string }>;
  getConfiguration: () => Promise<ServiceUriConfig>;
  getConnectionStatus: () => Promise<{ status: string; networkId?: string }>;
}

/** Unified set of providers needed for all contract interactions */
export interface AppProviders {
  /** Sends circuit + witness to proof server, returns ZK proof */
  proofProvider: { proofServerUri: string };
  /** Queries the indexer for on-chain state */
  publicDataProvider: { indexerUri: string };
  /** Wallet provider from Lace (balance, prove, submit) */
  walletProvider: LaceWalletAPI | null;
  /** Direct Midnight node access for tx submission */
  midnightProvider: {
    submitTx: (tx: string) => Promise<string>;
  } | null;
}

/**
 * Create providers from an already-connected Lace wallet.
 * The caller (WalletContext) has already called midnight.lace.connect(networkId)
 * and retrieved the service config via connectedApi.getConfiguration().
 */
export async function createProvidersFromWallet(
  laceApi: LaceWalletAPI,
  serviceConfig: ServiceUriConfig
): Promise<AppProviders> {
  if (!serviceConfig.indexerUri) {
    throw new Error(
      'Indexer URI not configured in Lace wallet. Check Midnight extension settings.'
    );
  }

  if (!serviceConfig.proverServerUri) {
    throw new Error(
      'Proof server URI not configured in Lace wallet. Check Midnight extension settings.'
    );
  }

  const proofProvider = {
    proofServerUri: serviceConfig.proverServerUri,
  };

  const publicDataProvider = {
    indexerUri: serviceConfig.indexerUri,
  };

  const midnightProvider = {
    submitTx: laceApi.submitTransaction.bind(laceApi),
  };

  return {
    proofProvider,
    publicDataProvider,
    walletProvider: laceApi,
    midnightProvider,
  };
}

/**
 * Create providers manually (for deployment scripts / testing).
 * Wallet operations must be handled separately.
 * Note: setNetworkId from @midnight-ntwrk/compact-runtime should be called
 * by the deployment script before using these providers.
 */
export function createProvidersManual(config: MidnightConfig): AppProviders {
  const proofProvider = {
    proofServerUri: config.proofServerUrl,
  };

  const publicDataProvider = {
    indexerUri: config.indexerUrl,
  };

  return {
    proofProvider,
    publicDataProvider,
    walletProvider: null,
    midnightProvider: null,
  };
}

// Network and service endpoint configuration for Midnight TestNet

export interface MidnightConfig {
  /** Midnight node RPC endpoint */
  nodeUrl: string;
  /** Indexer GraphQL endpoint for querying on-chain state */
  indexerUrl: string;
  /** Local proof server for ZK proof generation */
  proofServerUrl: string;
  /** Network identifier */
  networkId: string;
}

export const TESTNET_CONFIG: MidnightConfig = {
  nodeUrl: process.env.MIDNIGHT_NODE_URL || 'https://rpc.testnet.midnight.network',
  indexerUrl:
    process.env.MIDNIGHT_INDEXER_URL ||
    'https://indexer.testnet.midnight.network/api/v1/graphql',
  proofServerUrl: process.env.MIDNIGHT_PROOF_SERVER_URL || 'http://localhost:6300',
  networkId: process.env.MIDNIGHT_NETWORK_ID || 'testnet',
};

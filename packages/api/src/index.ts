// ============================================================================
// API Package Entry Point
// Exports providers, config, and types for the frontend.
// Services and witnesses import heavy SDK deps (@midnight-ntwrk/midnight-js-contracts)
// and should be imported directly by pages that need them, not via this barrel.
// ============================================================================

// Config
export { TESTNET_CONFIG, type MidnightConfig } from './config';

// Providers
export {
  createProvidersFromWallet,
  createProvidersManual,
  type AppProviders,
  type LaceWalletAPI,
  type ServiceUriConfig,
} from './providers';

// Types
export * from './types';

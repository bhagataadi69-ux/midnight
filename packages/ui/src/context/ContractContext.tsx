'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useWalletContext } from './WalletContext';
import { CONTRACT_ADDRESSES } from '@/lib/constants';
import type { AppProviders } from '@veteran-support/api';

interface ContractContextValue {
  isInitialized: boolean;
  isInitializing: boolean;
  providers: AppProviders | null;
  error: string | null;
  contractAddresses: typeof CONTRACT_ADDRESSES;
}

const ContractContext = createContext<ContractContextValue | null>(null);

export function ContractProvider({ children }: { children: React.ReactNode }) {
  const { isConnected, isDemo, walletApi, serviceUriConfig } = useWalletContext();
  const [state, setState] = useState<ContractContextValue>({
    isInitialized: false,
    isInitializing: false,
    providers: null,
    error: null,
    contractAddresses: CONTRACT_ADDRESSES,
  });

  useEffect(() => {
    if (!isConnected) {
      setState((prev) => ({
        ...prev,
        isInitialized: false,
        providers: null,
      }));
      return;
    }

    // Demo mode: create manual providers without wallet
    if (isDemo && serviceUriConfig) {
      (async () => {
        try {
          const { createProvidersManual } = await import('@veteran-support/api');
          const providers = createProvidersManual({
            networkId: serviceUriConfig.networkId,
            indexerUrl: serviceUriConfig.indexerUri,
            indexerWsUrl: serviceUriConfig.indexerWsUri || '',
            nodeUrl: serviceUriConfig.substrateNodeUri || '',
            proofServerUrl: serviceUriConfig.proverServerUri || '',
          });
          setState({
            isInitialized: true,
            isInitializing: false,
            providers,
            error: null,
            contractAddresses: CONTRACT_ADDRESSES,
          });
        } catch (err) {
          setState((prev) => ({
            ...prev,
            isInitializing: false,
            error: err instanceof Error ? err.message : 'Failed to initialize demo providers',
          }));
        }
      })();
      return;
    }

    // Real wallet mode: need walletApi and serviceUriConfig
    if (!walletApi || !serviceUriConfig) {
      setState((prev) => ({
        ...prev,
        isInitialized: false,
        providers: null,
      }));
      return;
    }

    async function initProviders() {
      setState((prev) => ({ ...prev, isInitializing: true, error: null }));

      try {
        // Dynamic import to avoid SSR issues with window.midnight
        const { createProvidersFromWallet } = await import(
          '@veteran-support/api'
        );
        const providers = await createProvidersFromWallet(walletApi!, serviceUriConfig!);

        setState({
          isInitialized: true,
          isInitializing: false,
          providers,
          error: null,
          contractAddresses: CONTRACT_ADDRESSES,
        });
      } catch (err) {
        setState((prev) => ({
          ...prev,
          isInitializing: false,
          error:
            err instanceof Error
              ? err.message
              : 'Failed to initialize contract providers',
        }));
      }
    }

    initProviders();
  }, [isConnected, isDemo, walletApi, serviceUriConfig]);

  return (
    <ContractContext.Provider value={state}>{children}</ContractContext.Provider>
  );
}

export function useContractContext() {
  const ctx = useContext(ContractContext);
  if (!ctx) {
    throw new Error('useContractContext must be used within ContractProvider');
  }
  return ctx;
}

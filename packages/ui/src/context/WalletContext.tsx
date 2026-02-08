'use client';

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { LaceWalletAPI, ServiceUriConfig } from '@veteran-support/api';

interface WalletState {
  isConnected: boolean;
  isConnecting: boolean;
  isDemo: boolean;
  walletApi: LaceWalletAPI | null;
  serviceUriConfig: ServiceUriConfig | null;
  address: string | null;
  networkId: string | null;
  balance: string | null;
  error: string | null;
}

interface WalletContextValue extends WalletState {
  connect: () => Promise<void>;
  connectDemo: () => void;
  disconnect: () => void;
}

const STORAGE_KEY = 'vsWalletConnected';

const WalletContext = createContext<WalletContextValue | null>(null);

export function WalletProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<WalletState>({
    isConnected: false,
    isConnecting: false,
    isDemo: false,
    walletApi: null,
    serviceUriConfig: null,
    address: null,
    networkId: null,
    balance: null,
    error: null,
  });

  const connect = useCallback(async () => {
    setState((prev) => ({ ...prev, isConnecting: true, error: null }));

    try {
      const midnight = (window as any).midnight;

      if (!midnight) {
        throw new Error(
          'Midnight wallet not detected. Please install the Midnight-enabled Lace wallet from the Midnight developer portal (midnight.network). The standard Cardano Lace wallet does not include Midnight support.'
        );
      }

      // Find available wallet — prefer 'lace' but accept any
      const walletId = midnight.lace ? 'lace' : Object.keys(midnight)[0];
      if (!walletId) {
        throw new Error(
          'No Midnight wallet found. Ensure Lace is unlocked and has Midnight network enabled.'
        );
      }

      const wallet = midnight[walletId];

      // Use correct DApp connector API: connect(networkId), not enable()
      const api: LaceWalletAPI = await wallet.connect('TestNet');

      // Get service config from the connected wallet (not from wallet.serviceUriConfig)
      const serviceConfig: ServiceUriConfig = await api.getConfiguration();

      // Get wallet address
      let address = 'Connected';
      try {
        const addrInfo = await api.getUnshieldedAddress();
        address = addrInfo.unshieldedAddress || address;
      } catch {
        // Fallback — address stays as 'Connected'
      }

      // Get balance
      let balance: string | null = null;
      try {
        const dustInfo = await api.getDustBalance();
        balance = dustInfo.balance.toString();
      } catch {
        // Balance unavailable — non-critical
      }

      // Network ID from service config
      const networkId = serviceConfig.networkId || null;

      // Persist connection flag
      localStorage.setItem(STORAGE_KEY, 'true');

      setState({
        isConnected: true,
        isConnecting: false,
        isDemo: false,
        walletApi: api,
        serviceUriConfig: serviceConfig,
        address,
        networkId,
        balance,
        error: null,
      });
    } catch (err) {
      setState((prev) => ({
        ...prev,
        isConnecting: false,
        error: err instanceof Error ? err.message : 'Failed to connect wallet',
      }));
    }
  }, []);

  const connectDemo = useCallback(() => {
    localStorage.setItem(STORAGE_KEY, 'demo');
    setState({
      isConnected: true,
      isConnecting: false,
      isDemo: true,
      walletApi: null,
      serviceUriConfig: {
        indexerUri: 'https://indexer.testnet.midnight.network/api/v1/graphql',
        indexerWsUri: 'wss://indexer.testnet.midnight.network/api/v1/graphql/ws',
        proverServerUri: 'http://localhost:6300',
        substrateNodeUri: 'wss://rpc.testnet.midnight.network',
        networkId: 'TestNet',
      },
      address: 'demo_0x0000000000000000',
      networkId: 'TestNet (Demo)',
      balance: '0',
      error: null,
    });
  }, []);

  const disconnect = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      isConnected: false,
      isConnecting: false,
      isDemo: false,
      walletApi: null,
      serviceUriConfig: null,
      address: null,
      networkId: null,
      balance: null,
      error: null,
    });
  }, []);

  // Auto-reconnect on mount if was previously connected
  useEffect(() => {
    const wasConnected = localStorage.getItem(STORAGE_KEY);
    if (wasConnected === 'demo') {
      connectDemo();
    } else if (wasConnected === 'true') {
      connect();
    }
  }, [connect, connectDemo]);

  return (
    <WalletContext.Provider value={{ ...state, connect, connectDemo, disconnect }}>
      {children}
    </WalletContext.Provider>
  );
}

export function useWalletContext() {
  const ctx = useContext(WalletContext);
  if (!ctx) {
    throw new Error('useWalletContext must be used within WalletProvider');
  }
  return ctx;
}

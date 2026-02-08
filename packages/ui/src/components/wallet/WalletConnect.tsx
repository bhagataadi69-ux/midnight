'use client';

import React from 'react';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { useWalletContext } from '@/context/WalletContext';

export function WalletConnect() {
  const { isConnected, isConnecting, isDemo, address, balance, networkId, error, connect, connectDemo, disconnect } =
    useWalletContext();

  if (isConnected) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 px-3 py-1.5 bg-veteran-50 rounded-lg border border-veteran-200">
          <div className={`w-2 h-2 rounded-full ${isDemo ? 'bg-yellow-500' : 'bg-veteran-500'} animate-pulse`} />
          <span className="text-sm font-medium text-veteran-700">
            {isDemo
              ? 'Demo Mode'
              : address && address.length > 16
                ? `${address.slice(0, 8)}...${address.slice(-8)}`
                : address}
          </span>
        </div>
        {balance && !isDemo && (
          <span className="text-xs text-gray-500">
            {balance} tDUST
          </span>
        )}
        {networkId && (
          <Badge variant={isDemo ? 'warning' : 'info'}>{networkId}</Badge>
        )}
        <Button variant="ghost" size="sm" onClick={disconnect}>
          Disconnect
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <Button
          variant="primary"
          size="sm"
          onClick={connect}
          isLoading={isConnecting}
        >
          {isConnecting ? 'Connecting...' : 'Connect Lace Wallet'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={connectDemo}
        >
          Demo Mode
        </Button>
      </div>
      {error && (
        <div className="flex flex-col gap-1 max-w-md">
          <span className="text-xs text-red-500">{error}</span>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={connect}>
              Retry
            </Button>
            <Button variant="ghost" size="sm" onClick={connectDemo}>
              Use Demo Mode Instead
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

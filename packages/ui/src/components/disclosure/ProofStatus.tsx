'use client';

import React from 'react';
import { Card, CardBody } from '../ui/Card';

export type ProofState =
  | 'idle'
  | 'preparing'
  | 'proving'
  | 'submitting'
  | 'confirmed'
  | 'error';

interface ProofStatusProps {
  state: ProofState;
  txHash?: string;
  error?: string;
  onReset?: () => void;
}

const STEPS: { key: ProofState; label: string }[] = [
  { key: 'preparing', label: 'Preparing witnesses' },
  { key: 'proving', label: 'Generating ZK proof' },
  { key: 'submitting', label: 'Submitting transaction' },
  { key: 'confirmed', label: 'Confirmed on-chain' },
];

export function ProofStatus({ state, txHash, error, onReset }: ProofStatusProps) {
  if (state === 'idle') return null;

  const currentStepIndex = STEPS.findIndex((s) => s.key === state);

  return (
    <Card className="animate-fade-in">
      <CardBody>
        <h4 className="text-sm font-semibold text-midnight-800 mb-4">
          Proof Generation Status
        </h4>

        {/* Progress steps */}
        <div className="space-y-3">
          {STEPS.map((step, index) => {
            let status: 'completed' | 'active' | 'pending' = 'pending';
            if (state === 'error') {
              status = index < currentStepIndex ? 'completed' : index === currentStepIndex ? 'active' : 'pending';
            } else if (state === 'confirmed') {
              status = 'completed';
            } else if (index < currentStepIndex) {
              status = 'completed';
            } else if (index === currentStepIndex) {
              status = 'active';
            }

            return (
              <div key={step.key} className="flex items-center gap-3">
                {/* Status indicator */}
                <div className="flex-shrink-0">
                  {status === 'completed' ? (
                    <div className="w-6 h-6 rounded-full bg-veteran-500 flex items-center justify-center">
                      <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  ) : status === 'active' ? (
                    <div className="w-6 h-6 rounded-full border-2 border-midnight-500 flex items-center justify-center animate-pulse-glow">
                      <div className="w-2 h-2 rounded-full bg-midnight-500" />
                    </div>
                  ) : (
                    <div className="w-6 h-6 rounded-full border-2 border-gray-300" />
                  )}
                </div>

                {/* Label */}
                <span
                  className={`text-sm ${
                    status === 'completed'
                      ? 'text-veteran-700 font-medium'
                      : status === 'active'
                      ? 'text-midnight-700 font-medium'
                      : 'text-gray-400'
                  }`}
                >
                  {step.label}
                  {status === 'active' && step.key === 'proving' && (
                    <span className="text-xs text-gray-500 ml-2">
                      (this may take 10-30 seconds)
                    </span>
                  )}
                </span>
              </div>
            );
          })}
        </div>

        {/* Progress bar for proving step */}
        {state === 'proving' && (
          <div className="mt-4 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <div className="h-full proof-progress rounded-full" style={{ width: '60%' }} />
          </div>
        )}

        {/* Success */}
        {state === 'confirmed' && txHash && (
          <div className="mt-4 p-3 bg-veteran-50 rounded-lg border border-veteran-200">
            <p className="text-sm font-medium text-veteran-700">
              Proof verified on-chain!
            </p>
            <p className="text-xs text-veteran-600 font-mono mt-1 break-all">
              TX: {txHash}
            </p>
          </div>
        )}

        {/* Error */}
        {state === 'error' && error && (
          <div className="mt-4 p-3 bg-red-50 rounded-lg border border-red-200">
            <p className="text-sm font-medium text-red-700">Proof failed</p>
            <p className="text-xs text-red-600 mt-1">{error}</p>
            {onReset && (
              <button
                onClick={onReset}
                className="mt-2 text-xs text-red-700 underline hover:no-underline"
              >
                Try again
              </button>
            )}
          </div>
        )}
      </CardBody>
    </Card>
  );
}

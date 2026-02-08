'use client';

import { useState, useCallback } from 'react';
import type { ProofState } from '@/components/disclosure/ProofStatus';

interface UseProofGenerationResult {
  state: ProofState;
  txHash: string | null;
  error: string | null;
  execute: (proofFn: () => Promise<{ txHash: string }>) => Promise<void>;
  reset: () => void;
}

export function useProofGeneration(): UseProofGenerationResult {
  const [state, setState] = useState<ProofState>('idle');
  const [txHash, setTxHash] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const reset = useCallback(() => {
    setState('idle');
    setTxHash(null);
    setError(null);
  }, []);

  const execute = useCallback(
    async (proofFn: () => Promise<{ txHash: string }>) => {
      const PROOF_TIMEOUT_MS = 120_000; // 2 minutes max
      const timeoutId: ReturnType<typeof setTimeout> | null = null;

      try {
        setState('preparing');
        setError(null);
        setTxHash(null);

        setState('proving');

        // Race the proof function against a timeout
        const result = await Promise.race([
          proofFn(),
          new Promise<never>((_, reject) => {
            setTimeout(
              () => reject(new Error('Proof generation timed out after 2 minutes.')),
              PROOF_TIMEOUT_MS
            );
          }),
        ]);

        setState('submitting');
        setState('confirmed');
        setTxHash(result.txHash);
      } catch (err) {
        setState('error');
        setError(
          err instanceof Error ? err.message : 'Proof generation failed'
        );
      }
    },
    []
  );

  return { state, txHash, error, execute, reset };
}

'use client';

import React, { useState, useCallback } from 'react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { SelectiveDisclosure } from '@/components/disclosure/SelectiveDisclosure';
import { ProofStatus } from '@/components/disclosure/ProofStatus';
import { useWalletContext } from '@/context/WalletContext';
import { useProofGeneration } from '@/hooks/useProofGeneration';
import {
  SERVICE_BRANCH_LABELS,
  RANK_CATEGORY_LABELS,
  CLEARANCE_LABELS,
  ServiceBranch,
  RankCategory,
  SecurityClearanceLevel,
} from '@veteran-support/api';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type TierKey = 'basic' | 'standard' | 'enhanced' | 'clearance';

interface FieldDescriptor {
  key: string;
  label: string;
  description: string;
  value?: string;
  isRequired: boolean;
}

interface TierDefinition {
  key: TierKey;
  title: string;
  subtitle: string;
  proofType: string;
  disclosureTitle: string;
  disclosureDescription: string;
  revealed: { label: string; value?: string }[];
  hidden: { label: string }[];
  fields: FieldDescriptor[];
  color: string;
  icon: React.ReactNode;
}

// ---------------------------------------------------------------------------
// Mock veteran data (simulates local credential store)
// ---------------------------------------------------------------------------

const MOCK_VETERAN = {
  isVeteran: true,
  serviceBranch: ServiceBranch.ARMY,
  rank: RankCategory.NCO,
  dischargeStatus: 'Honorable',
  mosCode: '11B - Infantryman',
  securityClearance: SecurityClearanceLevel.SECRET,
};

// ---------------------------------------------------------------------------
// Tier definitions
// ---------------------------------------------------------------------------

const TIERS: TierDefinition[] = [
  {
    key: 'basic',
    title: 'Basic Verification',
    subtitle: 'Prove veteran status only -- no personal details revealed.',
    proofType: 'Veteran Status',
    disclosureTitle: 'Basic Veteran Proof',
    disclosureDescription:
      'Generate a zero-knowledge proof that you are a registered veteran without revealing any service details.',
    revealed: [{ label: 'Veteran Status', value: 'Verified' }],
    hidden: [
      { label: 'Branch' },
      { label: 'Rank' },
      { label: 'Discharge' },
      { label: 'MOS' },
      { label: 'Clearance' },
    ],
    fields: [
      {
        key: 'veteranStatus',
        label: 'Veteran Status',
        description: 'Proves you are a registered veteran on-chain.',
        value: 'Verified Veteran',
        isRequired: true,
      },
      {
        key: 'serviceBranch',
        label: 'Service Branch',
        description: 'Branch of military service.',
        value: SERVICE_BRANCH_LABELS[MOCK_VETERAN.serviceBranch],
        isRequired: false,
      },
      {
        key: 'rank',
        label: 'Rank Category',
        description: 'Rank category achieved during service.',
        value: RANK_CATEGORY_LABELS[MOCK_VETERAN.rank],
        isRequired: false,
      },
      {
        key: 'dischargeStatus',
        label: 'Discharge Status',
        description: 'Character of discharge from service.',
        value: MOCK_VETERAN.dischargeStatus,
        isRequired: false,
      },
      {
        key: 'clearance',
        label: 'Security Clearance',
        description: 'Highest clearance level held.',
        value: CLEARANCE_LABELS[MOCK_VETERAN.securityClearance],
        isRequired: false,
      },
    ],
    color: 'midnight',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
        />
      </svg>
    ),
  },
  {
    key: 'standard',
    title: 'Standard Verification',
    subtitle: 'Prove veteran status with honorable discharge confirmation.',
    proofType: 'Honorable Discharge',
    disclosureTitle: 'Honorable Discharge Proof',
    disclosureDescription:
      'Generate a proof showing veteran status and honorable discharge without revealing branch, rank, or clearance.',
    revealed: [
      { label: 'Veteran Status', value: 'Verified' },
      { label: 'Discharge', value: 'Honorable' },
    ],
    hidden: [
      { label: 'Branch' },
      { label: 'Rank' },
      { label: 'MOS' },
      { label: 'Clearance' },
    ],
    fields: [
      {
        key: 'veteranStatus',
        label: 'Veteran Status',
        description: 'Proves you are a registered veteran on-chain.',
        value: 'Verified Veteran',
        isRequired: true,
      },
      {
        key: 'dischargeStatus',
        label: 'Discharge Status',
        description: 'Reveals that your discharge was honorable.',
        value: MOCK_VETERAN.dischargeStatus,
        isRequired: true,
      },
      {
        key: 'serviceBranch',
        label: 'Service Branch',
        description: 'Branch of military service.',
        value: SERVICE_BRANCH_LABELS[MOCK_VETERAN.serviceBranch],
        isRequired: false,
      },
      {
        key: 'rank',
        label: 'Rank Category',
        description: 'Rank category achieved during service.',
        value: RANK_CATEGORY_LABELS[MOCK_VETERAN.rank],
        isRequired: false,
      },
      {
        key: 'clearance',
        label: 'Security Clearance',
        description: 'Highest clearance level held.',
        value: CLEARANCE_LABELS[MOCK_VETERAN.securityClearance],
        isRequired: false,
      },
    ],
    color: 'veteran',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
  {
    key: 'enhanced',
    title: 'Enhanced Verification',
    subtitle: 'Disclose branch and rank for targeted veteran hiring programs.',
    proofType: 'Branch & Rank',
    disclosureTitle: 'Branch & Rank Disclosure',
    disclosureDescription:
      'Reveal your service branch and rank category alongside veteran status. Clearance and MOS remain private.',
    revealed: [
      { label: 'Veteran Status', value: 'Verified' },
      { label: 'Discharge', value: 'Honorable' },
      { label: 'Branch', value: SERVICE_BRANCH_LABELS[MOCK_VETERAN.serviceBranch] },
      { label: 'Rank', value: RANK_CATEGORY_LABELS[MOCK_VETERAN.rank] },
    ],
    hidden: [{ label: 'MOS' }, { label: 'Clearance' }],
    fields: [
      {
        key: 'veteranStatus',
        label: 'Veteran Status',
        description: 'Proves you are a registered veteran on-chain.',
        value: 'Verified Veteran',
        isRequired: true,
      },
      {
        key: 'dischargeStatus',
        label: 'Discharge Status',
        description: 'Character of discharge from service.',
        value: MOCK_VETERAN.dischargeStatus,
        isRequired: true,
      },
      {
        key: 'serviceBranch',
        label: 'Service Branch',
        description: 'Branch of military service.',
        value: SERVICE_BRANCH_LABELS[MOCK_VETERAN.serviceBranch],
        isRequired: true,
      },
      {
        key: 'rank',
        label: 'Rank Category',
        description: 'Rank category achieved during service.',
        value: RANK_CATEGORY_LABELS[MOCK_VETERAN.rank],
        isRequired: true,
      },
      {
        key: 'clearance',
        label: 'Security Clearance',
        description: 'Highest clearance level held.',
        value: CLEARANCE_LABELS[MOCK_VETERAN.securityClearance],
        isRequired: false,
      },
    ],
    color: 'veteran',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
        />
      </svg>
    ),
  },
  {
    key: 'clearance',
    title: 'Clearance Verification',
    subtitle: 'Prove you hold at least a specified security clearance level.',
    proofType: 'Security Clearance',
    disclosureTitle: 'Minimum Clearance Proof',
    disclosureDescription:
      'Prove that your security clearance meets or exceeds the selected threshold without revealing the exact level.',
    revealed: [
      { label: 'Veteran Status', value: 'Verified' },
      { label: 'Clearance Threshold', value: 'Meets Minimum' },
    ],
    hidden: [
      { label: 'Branch' },
      { label: 'Rank' },
      { label: 'Discharge' },
      { label: 'MOS' },
      { label: 'Exact Clearance' },
    ],
    fields: [
      {
        key: 'veteranStatus',
        label: 'Veteran Status',
        description: 'Proves you are a registered veteran on-chain.',
        value: 'Verified Veteran',
        isRequired: true,
      },
      {
        key: 'clearanceThreshold',
        label: 'Meets Minimum Clearance',
        description: 'Proves your clearance meets the selected threshold.',
        value: 'Verified',
        isRequired: true,
      },
      {
        key: 'serviceBranch',
        label: 'Service Branch',
        description: 'Branch of military service.',
        value: SERVICE_BRANCH_LABELS[MOCK_VETERAN.serviceBranch],
        isRequired: false,
      },
      {
        key: 'rank',
        label: 'Rank Category',
        description: 'Rank category achieved during service.',
        value: RANK_CATEGORY_LABELS[MOCK_VETERAN.rank],
        isRequired: false,
      },
      {
        key: 'dischargeStatus',
        label: 'Discharge Status',
        description: 'Character of discharge from service.',
        value: MOCK_VETERAN.dischargeStatus,
        isRequired: false,
      },
    ],
    color: 'midnight',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
        />
      </svg>
    ),
  },
];

// ---------------------------------------------------------------------------
// Clearance-level options for the dropdown
// ---------------------------------------------------------------------------

const CLEARANCE_OPTIONS = [
  { value: SecurityClearanceLevel.CONFIDENTIAL, label: CLEARANCE_LABELS[SecurityClearanceLevel.CONFIDENTIAL] },
  { value: SecurityClearanceLevel.SECRET, label: CLEARANCE_LABELS[SecurityClearanceLevel.SECRET] },
  { value: SecurityClearanceLevel.TOP_SECRET, label: CLEARANCE_LABELS[SecurityClearanceLevel.TOP_SECRET] },
  { value: SecurityClearanceLevel.TOP_SECRET_SCI, label: CLEARANCE_LABELS[SecurityClearanceLevel.TOP_SECRET_SCI] },
];

// ---------------------------------------------------------------------------
// Page Component
// ---------------------------------------------------------------------------

export default function EmploymentPage() {
  const { isConnected, address } = useWalletContext();
  const { state: proofState, txHash, error: proofError, execute, reset } = useProofGeneration();

  const [selectedTier, setSelectedTier] = useState<TierKey | null>(null);
  const [minClearanceLevel, setMinClearanceLevel] = useState<SecurityClearanceLevel>(
    SecurityClearanceLevel.SECRET,
  );
  const [completedProofs, setCompletedProofs] = useState<Set<TierKey>>(new Set());

  // -----------------------------------------------------------------------
  // Wallet guard
  // -----------------------------------------------------------------------

  if (!isConnected) {
    return (
      <div className="py-12 space-y-6">
        <h1 className="text-2xl font-bold text-midnight-900">Employment Credentials</h1>
        <Alert variant="warning" title="Wallet Not Connected">
          Please connect your Lace wallet to generate employment credential proofs.
        </Alert>
      </div>
    );
  }

  // -----------------------------------------------------------------------
  // Mock proof execution per tier
  // -----------------------------------------------------------------------

  const handleProofSubmit = async (tierKey: TierKey, disclosedKeys: string[]) => {
    await execute(async () => {
      // Simulate ZK proof generation delay
      await new Promise((r) => setTimeout(r, 2000));

      const mockTxHash =
        '0x' +
        Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

      return { txHash: mockTxHash };
    });

    setCompletedProofs((prev) => new Set(prev).add(tierKey));
  };

  // -----------------------------------------------------------------------
  // Handlers
  // -----------------------------------------------------------------------

  const handleSelectTier = (tierKey: TierKey) => {
    reset();
    setSelectedTier(tierKey);
  };

  const handleBack = () => {
    reset();
    setSelectedTier(null);
  };

  // -----------------------------------------------------------------------
  // Tier detail view
  // -----------------------------------------------------------------------

  if (selectedTier) {
    const tier = TIERS.find((t) => t.key === selectedTier)!;

    return (
      <div className="py-6 space-y-6">
        {/* Back button */}
        <button
          onClick={handleBack}
          className="inline-flex items-center gap-1.5 text-sm text-midnight-600 hover:text-midnight-800 transition-colors"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to tiers
        </button>

        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-midnight-900">{tier.title}</h1>
          <p className="text-sm text-gray-500 mt-1">{tier.subtitle}</p>
        </div>

        {/* Clearance-specific dropdown */}
        {selectedTier === 'clearance' && (
          <Card>
            <CardBody>
              <label
                htmlFor="clearance-level"
                className="block text-sm font-semibold text-midnight-800 mb-2"
              >
                Required Minimum Clearance Level
              </label>
              <p className="text-xs text-gray-500 mb-3">
                Select the minimum clearance threshold the verifier requires. Your proof will
                confirm you meet or exceed this level without revealing your exact clearance.
              </p>
              <select
                id="clearance-level"
                value={minClearanceLevel}
                onChange={(e) => setMinClearanceLevel(Number(e.target.value) as SecurityClearanceLevel)}
                className="w-full rounded-lg border border-midnight-200 bg-white px-4 py-2.5 text-sm text-midnight-800 focus:border-veteran-500 focus:ring-2 focus:ring-veteran-200 outline-none transition-all"
              >
                {CLEARANCE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {MOCK_VETERAN.securityClearance < minClearanceLevel && (
                <Alert variant="error" className="mt-3">
                  Your clearance level does not meet this threshold. The proof would fail.
                </Alert>
              )}
            </CardBody>
          </Card>
        )}

        {/* Selective Disclosure */}
        <SelectiveDisclosure
          title={tier.disclosureTitle}
          description={tier.disclosureDescription}
          fields={tier.fields}
          onSubmit={(disclosedKeys) => handleProofSubmit(selectedTier, disclosedKeys)}
          isGeneratingProof={proofState === 'preparing' || proofState === 'proving' || proofState === 'submitting'}
          proofType={tier.proofType}
        />

        {/* Proof Status */}
        <ProofStatus state={proofState} txHash={txHash || undefined} error={proofError || undefined} onReset={reset} />

        {/* Success banner */}
        {proofState === 'confirmed' && (
          <Alert variant="success" title="Proof Generated Successfully">
            Your <strong>{tier.proofType}</strong> proof has been verified on-chain. Employers can
            now verify this credential without accessing your private service records.
          </Alert>
        )}
      </div>
    );
  }

  // -----------------------------------------------------------------------
  // Tier selection view (default)
  // -----------------------------------------------------------------------

  return (
    <div className="py-6 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-midnight-900">Employment Credentials</h1>
        <p className="text-sm text-gray-500 mt-1">
          Generate tiered zero-knowledge proofs for employer verification. Choose the disclosure
          level that matches the employer&apos;s requirements while keeping unnecessary details
          private.
        </p>
      </div>

      {/* Connected wallet */}
      <Card>
        <CardBody>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Connected Wallet</p>
              <p className="font-mono text-sm text-midnight-700 mt-1">{address}</p>
            </div>
            <Badge variant="success">Connected</Badge>
          </div>
        </CardBody>
      </Card>

      {/* Info alert */}
      <Alert variant="info" title="Tiered Disclosure">
        Each tier reveals progressively more information. Start with the lowest tier that satisfies
        the employer&apos;s requirements to maximize your privacy.
      </Alert>

      {/* Tier cards grid */}
      <div className="grid md:grid-cols-2 gap-6">
        {TIERS.map((tier, index) => {
          const isCompleted = completedProofs.has(tier.key);

          return (
            <Card key={tier.key} hover className="relative overflow-hidden">
              {/* Tier level indicator */}
              <div
                className={`absolute top-0 left-0 w-1 h-full ${
                  index === 0
                    ? 'bg-midnight-400'
                    : index === 1
                    ? 'bg-veteran-400'
                    : index === 2
                    ? 'bg-veteran-600'
                    : 'bg-midnight-700'
                }`}
              />

              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        index === 0
                          ? 'bg-midnight-100 text-midnight-600'
                          : index === 1
                          ? 'bg-veteran-100 text-veteran-600'
                          : index === 2
                          ? 'bg-veteran-100 text-veteran-700'
                          : 'bg-midnight-100 text-midnight-700'
                      }`}
                    >
                      {tier.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-midnight-900">{tier.title}</h3>
                      <p className="text-xs text-gray-500">Tier {index + 1}</p>
                    </div>
                  </div>
                  {isCompleted && <Badge variant="success">Completed</Badge>}
                </div>
              </CardHeader>

              <CardBody className="space-y-4">
                <p className="text-sm text-gray-600">{tier.subtitle}</p>

                {/* Revealed fields */}
                <div>
                  <p className="text-xs font-semibold text-veteran-700 uppercase tracking-wider mb-2">
                    Revealed to Employer
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {tier.revealed.map((field) => (
                      <Badge key={field.label} variant="revealed">
                        {field.label}
                        {field.value ? `: ${field.value}` : ''}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Hidden fields */}
                <div>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
                    Kept Private
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {tier.hidden.map((field) => (
                      <Badge key={field.label} variant="hidden">
                        {field.label}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Select tier button */}
                <Button
                  variant={tier.color === 'veteran' ? 'secondary' : 'primary'}
                  size="md"
                  className="w-full mt-2"
                  onClick={() => handleSelectTier(tier.key)}
                >
                  {isCompleted ? 'Regenerate Proof' : 'Select Tier'}
                </Button>
              </CardBody>
            </Card>
          );
        })}
      </div>

      {/* Completed proofs summary */}
      {completedProofs.size > 0 && (
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-midnight-900">Completed Proofs</h3>
          </CardHeader>
          <CardBody>
            <div className="space-y-2">
              {TIERS.filter((t) => completedProofs.has(t.key)).map((tier) => (
                <div
                  key={tier.key}
                  className="flex items-center justify-between p-3 rounded-lg bg-veteran-50 border border-veteran-200"
                >
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-5 h-5 text-veteran-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    <span className="text-sm font-medium text-veteran-800">{tier.title}</span>
                  </div>
                  <Badge variant="success">Verified</Badge>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

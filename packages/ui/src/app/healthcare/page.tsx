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
import { HEALTHCARE_TIER_LABELS } from '@veteran-support/api';

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

type HealthcareProofType =
  | 'eligibility'
  | 'min-tier'
  | 'service-connected'
  | 'min-disability-rating'
  | 'combat-veteran';

interface ProofOption {
  key: HealthcareProofType;
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  badgeLabel: string;
  fields: {
    key: string;
    label: string;
    description: string;
    value?: string;
    isRequired: boolean;
  }[];
  disclosureTitle: string;
  disclosureDescription: string;
}

/* -------------------------------------------------------------------------- */
/*  Mock transaction helper                                                   */
/* -------------------------------------------------------------------------- */

function generateMockTxHash(): string {
  const bytes = new Array(32)
    .fill(0)
    .map(() =>
      Math.floor(Math.random() * 256)
        .toString(16)
        .padStart(2, '0')
    )
    .join('');
  return '0x' + bytes;
}

/* -------------------------------------------------------------------------- */
/*  Proof option definitions                                                  */
/* -------------------------------------------------------------------------- */

const PROOF_OPTIONS: ProofOption[] = [
  {
    key: 'eligibility',
    title: 'Prove Eligibility',
    subtitle: 'Prove you are eligible for VA healthcare benefits without revealing your tier or rating.',
    icon: (
      <svg className="w-6 h-6 text-veteran-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
        />
      </svg>
    ),
    badgeLabel: 'Basic',
    disclosureTitle: 'Healthcare Eligibility Proof',
    disclosureDescription:
      'Generate a zero-knowledge proof that you are eligible for VA healthcare. Select which additional fields to reveal.',
    fields: [
      {
        key: 'isEligible',
        label: 'Healthcare Eligibility',
        description: 'Proves you hold a valid VA healthcare credential on-chain.',
        value: 'Eligible',
        isRequired: true,
      },
      {
        key: 'eligibilityTier',
        label: 'Priority Tier',
        description: 'Your assigned VA healthcare priority group.',
        value: 'Priority 1 - Service-Connected 50%+',
        isRequired: false,
      },
      {
        key: 'disabilityRating',
        label: 'Disability Rating',
        description: 'Your overall VA disability rating percentage.',
        value: '70%',
        isRequired: false,
      },
      {
        key: 'serviceConnected',
        label: 'Service-Connected',
        description: 'Whether your condition is service-connected.',
        value: 'Yes',
        isRequired: false,
      },
      {
        key: 'combatVeteran',
        label: 'Combat Veteran Status',
        description: 'Whether you served in a combat zone.',
        value: 'Yes',
        isRequired: false,
      },
      {
        key: 'fullName',
        label: 'Full Name',
        description: 'Your legal full name (PII - kept private by default).',
        isRequired: false,
      },
    ],
  },
  {
    key: 'min-tier',
    title: 'Minimum Tier',
    subtitle: 'Prove your priority group meets or exceeds a required tier without revealing the exact tier.',
    icon: (
      <svg className="w-6 h-6 text-midnight-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
        />
      </svg>
    ),
    badgeLabel: 'Range Proof',
    disclosureTitle: 'Minimum Priority Tier Proof',
    disclosureDescription:
      'Prove your healthcare priority tier is at or above a required threshold using a ZK range proof. Your exact tier remains hidden.',
    fields: [
      {
        key: 'meetsMinTier',
        label: 'Meets Minimum Tier',
        description: 'Proves your priority group meets the required minimum (e.g., Priority 3 or higher).',
        value: 'Tier >= Priority 3',
        isRequired: true,
      },
      {
        key: 'eligibilityTier',
        label: 'Exact Priority Tier',
        description: 'Your specific VA priority group assignment.',
        value: 'Priority 1 - Service-Connected 50%+',
        isRequired: false,
      },
      {
        key: 'serviceConnected',
        label: 'Service-Connected',
        description: 'Whether your condition is service-connected.',
        value: 'Yes',
        isRequired: false,
      },
      {
        key: 'fullName',
        label: 'Full Name',
        description: 'Your legal full name (PII - kept private by default).',
        isRequired: false,
      },
    ],
  },
  {
    key: 'service-connected',
    title: 'Service-Connected',
    subtitle: 'Prove your healthcare eligibility is due to a service-connected condition.',
    icon: (
      <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
    ),
    badgeLabel: 'Boolean',
    disclosureTitle: 'Service-Connected Disability Proof',
    disclosureDescription:
      'Generate a ZK proof confirming a service-connected condition without revealing your rating or personal details.',
    fields: [
      {
        key: 'serviceConnected',
        label: 'Service-Connected',
        description: 'Proves your disability or condition originated during active-duty service.',
        value: 'Yes',
        isRequired: true,
      },
      {
        key: 'disabilityRating',
        label: 'Disability Rating',
        description: 'Your overall VA disability rating percentage.',
        value: '70%',
        isRequired: false,
      },
      {
        key: 'eligibilityTier',
        label: 'Priority Tier',
        description: 'Your VA healthcare priority group.',
        value: 'Priority 1 - Service-Connected 50%+',
        isRequired: false,
      },
      {
        key: 'combatVeteran',
        label: 'Combat Veteran Status',
        description: 'Whether you served in a combat zone.',
        value: 'Yes',
        isRequired: false,
      },
      {
        key: 'fullName',
        label: 'Full Name',
        description: 'Your legal full name (PII - kept private by default).',
        isRequired: false,
      },
    ],
  },
  {
    key: 'min-disability-rating',
    title: 'Min Disability Rating',
    subtitle: 'Prove your disability rating meets or exceeds a minimum threshold (e.g., 50% or higher).',
    icon: (
      <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
    ),
    badgeLabel: 'Range Proof',
    disclosureTitle: 'Minimum Disability Rating Proof',
    disclosureDescription:
      'Generate a ZK range proof that your disability rating meets a minimum threshold without revealing the exact percentage.',
    fields: [
      {
        key: 'meetsMinRating',
        label: 'Meets Minimum Rating',
        description: 'Proves your disability rating meets or exceeds the required minimum (e.g., >= 50%).',
        value: 'Rating >= 50%',
        isRequired: true,
      },
      {
        key: 'disabilityRating',
        label: 'Exact Disability Rating',
        description: 'Your exact VA disability rating percentage.',
        value: '70%',
        isRequired: false,
      },
      {
        key: 'serviceConnected',
        label: 'Service-Connected',
        description: 'Whether your condition is service-connected.',
        value: 'Yes',
        isRequired: false,
      },
      {
        key: 'eligibilityTier',
        label: 'Priority Tier',
        description: 'Your VA healthcare priority group.',
        value: 'Priority 1 - Service-Connected 50%+',
        isRequired: false,
      },
      {
        key: 'fullName',
        label: 'Full Name',
        description: 'Your legal full name (PII - kept private by default).',
        isRequired: false,
      },
    ],
  },
  {
    key: 'combat-veteran',
    title: 'Combat Veteran',
    subtitle: 'Prove your combat veteran status for enhanced healthcare eligibility windows.',
    icon: (
      <svg className="w-6 h-6 text-midnight-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
    badgeLabel: 'Boolean',
    disclosureTitle: 'Combat Veteran Status Proof',
    disclosureDescription:
      'Generate a ZK proof confirming you served in a designated combat zone, qualifying for extended healthcare enrollment.',
    fields: [
      {
        key: 'combatVeteran',
        label: 'Combat Veteran',
        description: 'Proves you served in a designated combat theater of operations.',
        value: 'Yes',
        isRequired: true,
      },
      {
        key: 'serviceConnected',
        label: 'Service-Connected',
        description: 'Whether your condition is service-connected.',
        value: 'Yes',
        isRequired: false,
      },
      {
        key: 'eligibilityTier',
        label: 'Priority Tier',
        description: 'Your VA healthcare priority group.',
        value: 'Priority 1 - Service-Connected 50%+',
        isRequired: false,
      },
      {
        key: 'disabilityRating',
        label: 'Disability Rating',
        description: 'Your overall VA disability rating percentage.',
        value: '70%',
        isRequired: false,
      },
      {
        key: 'fullName',
        label: 'Full Name',
        description: 'Your legal full name (PII - kept private by default).',
        isRequired: false,
      },
    ],
  },
];

/* -------------------------------------------------------------------------- */
/*  Healthcare tier info panel                                                */
/* -------------------------------------------------------------------------- */

function HealthcareTierTable() {
  return (
    <Card>
      <CardHeader>
        <h3 className="text-sm font-semibold text-midnight-800">
          VA Healthcare Priority Groups
        </h3>
        <p className="text-xs text-gray-500 mt-0.5">
          These tiers determine priority for VA healthcare enrollment and co-pay levels.
        </p>
      </CardHeader>
      <CardBody className="p-0">
        <ul className="divide-y divide-gray-100">
          {Object.entries(HEALTHCARE_TIER_LABELS).map(([tier, label]) => (
            <li
              key={tier}
              className="flex items-center justify-between px-6 py-2.5 text-sm hover:bg-midnight-50 transition-colors"
            >
              <span className="text-midnight-700 font-medium">{label}</span>
              <Badge variant="info">Tier {Number(tier) + 1}</Badge>
            </li>
          ))}
        </ul>
      </CardBody>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/*  Page component                                                            */
/* -------------------------------------------------------------------------- */

export default function HealthcarePage() {
  const { isConnected, address } = useWalletContext();
  const { state, txHash, error, execute, reset } = useProofGeneration();
  const [selectedProof, setSelectedProof] = useState<HealthcareProofType | null>(null);

  /* ---------------------------------------------------------------------- */
  /*  Handlers                                                               */
  /* ---------------------------------------------------------------------- */

  const handleSelectProof = useCallback(
    (proofKey: HealthcareProofType) => {
      reset();
      setSelectedProof(proofKey);
    },
    [reset]
  );

  const handleBack = useCallback(() => {
    reset();
    setSelectedProof(null);
  }, [reset]);

  const handleProofSubmit = useCallback(
    async (_disclosedKeys: string[]) => {
      await execute(async () => {
        // Simulate ZK proof generation time (2-4 seconds)
        await new Promise((resolve) => setTimeout(resolve, 2000 + Math.random() * 2000));
        return { txHash: generateMockTxHash() };
      });
    },
    [execute]
  );

  /* ---------------------------------------------------------------------- */
  /*  Wallet guard                                                           */
  /* ---------------------------------------------------------------------- */

  if (!isConnected) {
    return (
      <div className="py-12 space-y-6">
        <div className="flex items-center gap-4">
          <svg
            className="w-10 h-10 text-red-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
          <h1 className="text-2xl font-bold text-midnight-900">
            Healthcare Benefits
          </h1>
        </div>
        <Alert variant="warning" title="Wallet Not Connected">
          Please connect your Lace wallet to generate healthcare benefit proofs.
          Your private veteran data never leaves your device -- only
          zero-knowledge proofs are submitted to the Midnight blockchain.
        </Alert>
      </div>
    );
  }

  /* ---------------------------------------------------------------------- */
  /*  Active proof option                                                    */
  /* ---------------------------------------------------------------------- */

  const activeOption = selectedProof
    ? PROOF_OPTIONS.find((o) => o.key === selectedProof) ?? null
    : null;

  /* ---------------------------------------------------------------------- */
  /*  Render                                                                 */
  /* ---------------------------------------------------------------------- */

  return (
    <div className="py-6 space-y-8">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <svg
            className="w-10 h-10 text-red-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
          <div>
            <h1 className="text-2xl font-bold text-midnight-900">
              Healthcare Benefits
            </h1>
            <p className="text-sm text-gray-500 mt-1">
              Generate zero-knowledge proofs for VA healthcare eligibility
            </p>
          </div>
        </div>

        {/* Connected wallet badge */}
        <div className="hidden sm:flex items-center gap-2 bg-midnight-50 px-3 py-1.5 rounded-lg border border-midnight-200">
          <div className="w-2 h-2 rounded-full bg-veteran-500" />
          <span className="text-xs font-mono text-midnight-700 truncate max-w-[140px]">
            {address}
          </span>
        </div>
      </div>

      {/* ZK explainer banner */}
      <Alert variant="info" title="Privacy-Preserving Healthcare Proofs">
        Each proof below uses ZK cryptography on the Midnight blockchain. You
        choose exactly which fields to reveal -- everything else remains
        cryptographically hidden. The verifier learns only what you authorize.
      </Alert>

      {/* ------------------------------------------------------------------ */}
      {/*  Proof selection grid (shown when no proof is selected)             */}
      {/* ------------------------------------------------------------------ */}

      {!selectedProof && (
        <>
          <div>
            <h2 className="text-lg font-semibold text-midnight-900 mb-4">
              Select a Proof Type
            </h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {PROOF_OPTIONS.map((option) => (
                <Card key={option.key} hover>
                  <CardBody className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        {option.icon}
                        <h3 className="font-semibold text-midnight-900">
                          {option.title}
                        </h3>
                      </div>
                      <Badge variant="info">{option.badgeLabel}</Badge>
                    </div>
                    <p className="text-sm text-gray-500 leading-relaxed">
                      {option.subtitle}
                    </p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {option.fields.map((field) => (
                        <Badge
                          key={field.key}
                          variant={field.isRequired ? 'revealed' : 'hidden'}
                        >
                          {field.isRequired ? 'REVEALED' : 'HIDDEN'}: {field.label}
                        </Badge>
                      ))}
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      className="w-full mt-2"
                      onClick={() => handleSelectProof(option.key)}
                    >
                      Select Proof
                    </Button>
                  </CardBody>
                </Card>
              ))}
            </div>
          </div>

          {/* Healthcare tier reference table */}
          <HealthcareTierTable />
        </>
      )}

      {/* ------------------------------------------------------------------ */}
      {/*  Active proof view (shown when a proof is selected)                 */}
      {/* ------------------------------------------------------------------ */}

      {activeOption && (
        <div className="space-y-6">
          {/* Back navigation */}
          <button
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 text-sm text-midnight-600 hover:text-midnight-800 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
            Back to proof selection
          </button>

          {/* Currently selected proof header */}
          <Card>
            <CardBody>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-veteran-100 flex items-center justify-center">
                    {activeOption.icon}
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-midnight-900">
                      {activeOption.title}
                    </h2>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {activeOption.subtitle}
                    </p>
                  </div>
                </div>
                <Badge variant="info">{activeOption.badgeLabel}</Badge>
              </div>
            </CardBody>
          </Card>

          {/* Selective Disclosure component */}
          <SelectiveDisclosure
            title={activeOption.disclosureTitle}
            description={activeOption.disclosureDescription}
            fields={activeOption.fields}
            onSubmit={handleProofSubmit}
            isGeneratingProof={
              state === 'preparing' ||
              state === 'proving' ||
              state === 'submitting'
            }
            proofType={activeOption.title}
          />

          {/* Proof status tracker */}
          <ProofStatus
            state={state}
            txHash={txHash ?? undefined}
            error={error ?? undefined}
            onReset={reset}
          />

          {/* Success actions */}
          {state === 'confirmed' && (
            <Card className="border-veteran-200">
              <CardBody>
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-veteran-100 flex items-center justify-center flex-shrink-0">
                    <svg
                      className="w-6 h-6 text-veteran-600"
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
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-veteran-800">
                      Proof Confirmed On-Chain
                    </h4>
                    <p className="text-sm text-veteran-600 mt-0.5">
                      Your healthcare {activeOption.title.toLowerCase()} proof has
                      been verified and recorded on the Midnight blockchain.
                      Share the transaction hash with the verifier.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-4">
                  <Button variant="outline" size="sm" onClick={handleBack}>
                    Generate Another Proof
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (txHash) {
                        navigator.clipboard.writeText(txHash);
                      }
                    }}
                  >
                    Copy TX Hash
                  </Button>
                </div>
              </CardBody>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}

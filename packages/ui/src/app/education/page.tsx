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
import { GI_BILL_CHAPTER_LABELS, GiBillChapter } from '@veteran-support/api';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ProofKey =
  | 'eligibility'
  | 'chapter'
  | 'remainingMonths'
  | 'minEligibility'
  | 'minServiceDays';

interface FieldDescriptor {
  key: string;
  label: string;
  description: string;
  value?: string;
  isRequired: boolean;
}

interface ProofOption {
  key: ProofKey;
  title: string;
  subtitle: string;
  proofType: string;
  disclosureTitle: string;
  disclosureDescription: string;
  revealed: { label: string; value?: string }[];
  hidden: { label: string }[];
  fields: FieldDescriptor[];
  color: 'midnight' | 'veteran';
  icon: React.ReactNode;
}

// ---------------------------------------------------------------------------
// Mock veteran education data (simulates local credential store)
// ---------------------------------------------------------------------------

const MOCK_EDUCATION = {
  giBillChapter: GiBillChapter.CHAPTER_33,
  eligibilityPercentage: 80,
  totalMonthsEntitled: 36,
  monthsUsed: 14,
  serviceDays: 1460, // ~4 years active duty
};

const remainingMonths = MOCK_EDUCATION.totalMonthsEntitled - MOCK_EDUCATION.monthsUsed;

// ---------------------------------------------------------------------------
// Proof option definitions
// ---------------------------------------------------------------------------

const PROOF_OPTIONS: ProofOption[] = [
  {
    key: 'eligibility',
    title: 'GI Bill Eligibility',
    subtitle:
      'Prove you are eligible for GI Bill education benefits without revealing chapter or usage details.',
    proofType: 'GI Bill Eligibility',
    disclosureTitle: 'GI Bill Eligibility Proof',
    disclosureDescription:
      'Generate a zero-knowledge proof that you hold valid GI Bill education benefits. No specific benefit details are revealed.',
    revealed: [{ label: 'GI Bill Eligible', value: 'Yes' }],
    hidden: [
      { label: 'Chapter' },
      { label: 'Remaining Months' },
      { label: 'Eligibility %' },
      { label: 'Service Days' },
    ],
    fields: [
      {
        key: 'giBillEligible',
        label: 'GI Bill Eligibility',
        description: 'Proves you hold valid GI Bill education benefits on-chain.',
        value: 'Eligible',
        isRequired: true,
      },
      {
        key: 'giBillChapter',
        label: 'GI Bill Chapter',
        description: 'The specific GI Bill chapter you are enrolled under.',
        value: GI_BILL_CHAPTER_LABELS[MOCK_EDUCATION.giBillChapter],
        isRequired: false,
      },
      {
        key: 'remainingMonths',
        label: 'Remaining Months',
        description: 'Number of benefit months remaining.',
        value: `${remainingMonths} months`,
        isRequired: false,
      },
      {
        key: 'eligibilityPercentage',
        label: 'Eligibility Percentage',
        description: 'Your benefit eligibility percentage.',
        value: `${MOCK_EDUCATION.eligibilityPercentage}%`,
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
    key: 'chapter',
    title: 'Disclose Chapter',
    subtitle:
      'Reveal which GI Bill chapter you are enrolled under for institutional verification.',
    proofType: 'GI Bill Chapter',
    disclosureTitle: 'GI Bill Chapter Disclosure',
    disclosureDescription:
      'Generate a proof that reveals your GI Bill chapter. Remaining months, eligibility percentage, and service days stay private.',
    revealed: [
      { label: 'GI Bill Eligible', value: 'Yes' },
      { label: 'Chapter', value: GI_BILL_CHAPTER_LABELS[MOCK_EDUCATION.giBillChapter] },
    ],
    hidden: [
      { label: 'Remaining Months' },
      { label: 'Eligibility %' },
      { label: 'Service Days' },
    ],
    fields: [
      {
        key: 'giBillEligible',
        label: 'GI Bill Eligibility',
        description: 'Proves you hold valid GI Bill education benefits.',
        value: 'Eligible',
        isRequired: true,
      },
      {
        key: 'giBillChapter',
        label: 'GI Bill Chapter',
        description: 'The specific GI Bill chapter you are enrolled under.',
        value: GI_BILL_CHAPTER_LABELS[MOCK_EDUCATION.giBillChapter],
        isRequired: true,
      },
      {
        key: 'remainingMonths',
        label: 'Remaining Months',
        description: 'Number of benefit months remaining.',
        value: `${remainingMonths} months`,
        isRequired: false,
      },
      {
        key: 'eligibilityPercentage',
        label: 'Eligibility Percentage',
        description: 'Your benefit eligibility percentage.',
        value: `${MOCK_EDUCATION.eligibilityPercentage}%`,
        isRequired: false,
      },
      {
        key: 'serviceDays',
        label: 'Service Days',
        description: 'Total qualifying active-duty service days.',
        value: `${MOCK_EDUCATION.serviceDays} days`,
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
          d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
        />
      </svg>
    ),
  },
  {
    key: 'remainingMonths',
    title: 'Remaining Months',
    subtitle:
      'Prove you have at least a certain number of benefit months remaining.',
    proofType: 'Remaining Months',
    disclosureTitle: 'Remaining Months Proof',
    disclosureDescription:
      'Generate a proof that your remaining GI Bill months meet or exceed the required threshold. The exact number of months is not revealed.',
    revealed: [
      { label: 'GI Bill Eligible', value: 'Yes' },
      { label: 'Meets Month Threshold', value: 'Yes' },
    ],
    hidden: [
      { label: 'Exact Remaining Months' },
      { label: 'Chapter' },
      { label: 'Eligibility %' },
      { label: 'Service Days' },
    ],
    fields: [
      {
        key: 'giBillEligible',
        label: 'GI Bill Eligibility',
        description: 'Proves you hold valid GI Bill education benefits.',
        value: 'Eligible',
        isRequired: true,
      },
      {
        key: 'meetsMonthThreshold',
        label: 'Meets Month Threshold',
        description: 'Proves remaining months meet or exceed the required minimum.',
        value: 'Verified',
        isRequired: true,
      },
      {
        key: 'giBillChapter',
        label: 'GI Bill Chapter',
        description: 'The specific GI Bill chapter you are enrolled under.',
        value: GI_BILL_CHAPTER_LABELS[MOCK_EDUCATION.giBillChapter],
        isRequired: false,
      },
      {
        key: 'eligibilityPercentage',
        label: 'Eligibility Percentage',
        description: 'Your benefit eligibility percentage.',
        value: `${MOCK_EDUCATION.eligibilityPercentage}%`,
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
          d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        />
      </svg>
    ),
  },
  {
    key: 'minEligibility',
    title: 'Min Eligibility %',
    subtitle:
      'Prove your eligibility percentage meets or exceeds a required minimum.',
    proofType: 'Min Eligibility %',
    disclosureTitle: 'Minimum Eligibility Percentage Proof',
    disclosureDescription:
      'Generate a proof that your GI Bill eligibility percentage meets or exceeds the required threshold without revealing the exact value.',
    revealed: [
      { label: 'GI Bill Eligible', value: 'Yes' },
      { label: 'Meets Eligibility Threshold', value: 'Yes' },
    ],
    hidden: [
      { label: 'Exact Eligibility %' },
      { label: 'Remaining Months' },
      { label: 'Chapter' },
      { label: 'Service Days' },
    ],
    fields: [
      {
        key: 'giBillEligible',
        label: 'GI Bill Eligibility',
        description: 'Proves you hold valid GI Bill education benefits.',
        value: 'Eligible',
        isRequired: true,
      },
      {
        key: 'meetsEligibilityThreshold',
        label: 'Meets Eligibility Threshold',
        description:
          'Proves your eligibility percentage meets or exceeds the required minimum.',
        value: 'Verified',
        isRequired: true,
      },
      {
        key: 'giBillChapter',
        label: 'GI Bill Chapter',
        description: 'The specific GI Bill chapter you are enrolled under.',
        value: GI_BILL_CHAPTER_LABELS[MOCK_EDUCATION.giBillChapter],
        isRequired: false,
      },
      {
        key: 'remainingMonths',
        label: 'Remaining Months',
        description: 'Number of benefit months remaining.',
        value: `${remainingMonths} months`,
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
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
        />
      </svg>
    ),
  },
  {
    key: 'minServiceDays',
    title: 'Min Service Days',
    subtitle:
      'Prove your total qualifying service days meet or exceed a required minimum.',
    proofType: 'Min Service Days',
    disclosureTitle: 'Minimum Service Days Proof',
    disclosureDescription:
      'Generate a proof that your total active-duty service days meet or exceed the required threshold without revealing the exact count.',
    revealed: [
      { label: 'GI Bill Eligible', value: 'Yes' },
      { label: 'Meets Service Days Threshold', value: 'Yes' },
    ],
    hidden: [
      { label: 'Exact Service Days' },
      { label: 'Chapter' },
      { label: 'Remaining Months' },
      { label: 'Eligibility %' },
    ],
    fields: [
      {
        key: 'giBillEligible',
        label: 'GI Bill Eligibility',
        description: 'Proves you hold valid GI Bill education benefits.',
        value: 'Eligible',
        isRequired: true,
      },
      {
        key: 'meetsServiceDaysThreshold',
        label: 'Meets Service Days Threshold',
        description:
          'Proves your qualifying service days meet or exceed the required minimum.',
        value: 'Verified',
        isRequired: true,
      },
      {
        key: 'giBillChapter',
        label: 'GI Bill Chapter',
        description: 'The specific GI Bill chapter you are enrolled under.',
        value: GI_BILL_CHAPTER_LABELS[MOCK_EDUCATION.giBillChapter],
        isRequired: false,
      },
      {
        key: 'eligibilityPercentage',
        label: 'Eligibility Percentage',
        description: 'Your benefit eligibility percentage.',
        value: `${MOCK_EDUCATION.eligibilityPercentage}%`,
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
          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    ),
  },
];

// ---------------------------------------------------------------------------
// Page Component
// ---------------------------------------------------------------------------

export default function EducationPage() {
  const { isConnected, address } = useWalletContext();
  const {
    state: proofState,
    txHash,
    error: proofError,
    execute,
    reset,
  } = useProofGeneration();

  const [selectedProof, setSelectedProof] = useState<ProofKey | null>(null);
  const [minMonthsThreshold, setMinMonthsThreshold] = useState<number>(12);
  const [minEligibilityThreshold, setMinEligibilityThreshold] = useState<number>(50);
  const [minServiceDaysThreshold, setMinServiceDaysThreshold] = useState<number>(730);
  const [completedProofs, setCompletedProofs] = useState<Set<ProofKey>>(new Set());

  // -------------------------------------------------------------------------
  // Wallet guard
  // -------------------------------------------------------------------------

  if (!isConnected) {
    return (
      <div className="py-12 space-y-6">
        <h1 className="text-2xl font-bold text-midnight-900">
          Education Benefits
        </h1>
        <Alert variant="warning" title="Wallet Not Connected">
          Please connect your Lace wallet to generate GI Bill education benefit
          proofs.
        </Alert>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Mock proof execution
  // -------------------------------------------------------------------------

  const handleProofSubmit = async (
    proofKey: ProofKey,
    disclosedKeys: string[],
  ) => {
    await execute(async () => {
      // Simulate ZK proof generation delay
      await new Promise((r) => setTimeout(r, 2000));

      const mockTxHash =
        '0x' +
        Array.from({ length: 64 }, () =>
          Math.floor(Math.random() * 16).toString(16),
        ).join('');

      return { txHash: mockTxHash };
    });

    setCompletedProofs((prev) => new Set(prev).add(proofKey));
  };

  // -------------------------------------------------------------------------
  // Handlers
  // -------------------------------------------------------------------------

  const handleSelectProof = (proofKey: ProofKey) => {
    reset();
    setSelectedProof(proofKey);
  };

  const handleBack = () => {
    reset();
    setSelectedProof(null);
  };

  // -------------------------------------------------------------------------
  // Threshold validation helpers
  // -------------------------------------------------------------------------

  const isMonthThresholdExceeded = remainingMonths < minMonthsThreshold;
  const isEligibilityThresholdExceeded =
    MOCK_EDUCATION.eligibilityPercentage < minEligibilityThreshold;
  const isServiceDaysThresholdExceeded =
    MOCK_EDUCATION.serviceDays < minServiceDaysThreshold;

  // -------------------------------------------------------------------------
  // Proof detail view
  // -------------------------------------------------------------------------

  if (selectedProof) {
    const option = PROOF_OPTIONS.find((o) => o.key === selectedProof)!;

    return (
      <div className="py-6 space-y-6">
        {/* Back button */}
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
          Back to proof options
        </button>

        {/* Page heading */}
        <div>
          <h1 className="text-2xl font-bold text-midnight-900">
            {option.title}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{option.subtitle}</p>
        </div>

        {/* Threshold input for Remaining Months */}
        {selectedProof === 'remainingMonths' && (
          <Card>
            <CardBody>
              <label
                htmlFor="min-months"
                className="block text-sm font-semibold text-midnight-800 mb-2"
              >
                Required Minimum Months
              </label>
              <p className="text-xs text-gray-500 mb-3">
                Enter the minimum number of remaining benefit months the
                verifier requires. Your proof will confirm you meet or exceed
                this threshold without revealing your exact remaining months.
              </p>
              <input
                id="min-months"
                type="number"
                min={1}
                max={36}
                value={minMonthsThreshold}
                onChange={(e) =>
                  setMinMonthsThreshold(
                    Math.max(1, Math.min(36, Number(e.target.value))),
                  )
                }
                className="w-full rounded-lg border border-midnight-200 bg-white px-4 py-2.5 text-sm text-midnight-800 focus:border-veteran-500 focus:ring-2 focus:ring-veteran-200 outline-none transition-all"
              />
              {isMonthThresholdExceeded && (
                <Alert variant="error" className="mt-3">
                  You have {remainingMonths} months remaining, which does not
                  meet the {minMonthsThreshold}-month threshold. The proof would
                  fail.
                </Alert>
              )}
            </CardBody>
          </Card>
        )}

        {/* Threshold input for Min Eligibility % */}
        {selectedProof === 'minEligibility' && (
          <Card>
            <CardBody>
              <label
                htmlFor="min-eligibility"
                className="block text-sm font-semibold text-midnight-800 mb-2"
              >
                Required Minimum Eligibility Percentage
              </label>
              <p className="text-xs text-gray-500 mb-3">
                Enter the minimum eligibility percentage the verifier requires.
                Your proof will confirm your percentage meets or exceeds this
                threshold without revealing the exact value.
              </p>
              <input
                id="min-eligibility"
                type="number"
                min={1}
                max={100}
                value={minEligibilityThreshold}
                onChange={(e) =>
                  setMinEligibilityThreshold(
                    Math.max(1, Math.min(100, Number(e.target.value))),
                  )
                }
                className="w-full rounded-lg border border-midnight-200 bg-white px-4 py-2.5 text-sm text-midnight-800 focus:border-veteran-500 focus:ring-2 focus:ring-veteran-200 outline-none transition-all"
              />
              {isEligibilityThresholdExceeded && (
                <Alert variant="error" className="mt-3">
                  Your eligibility is {MOCK_EDUCATION.eligibilityPercentage}%,
                  which does not meet the {minEligibilityThreshold}% threshold.
                  The proof would fail.
                </Alert>
              )}
            </CardBody>
          </Card>
        )}

        {/* Threshold input for Min Service Days */}
        {selectedProof === 'minServiceDays' && (
          <Card>
            <CardBody>
              <label
                htmlFor="min-service-days"
                className="block text-sm font-semibold text-midnight-800 mb-2"
              >
                Required Minimum Service Days
              </label>
              <p className="text-xs text-gray-500 mb-3">
                Enter the minimum number of qualifying active-duty service days
                the verifier requires. Your proof will confirm your days meet or
                exceed this threshold without revealing the exact count.
              </p>
              <input
                id="min-service-days"
                type="number"
                min={1}
                max={10000}
                value={minServiceDaysThreshold}
                onChange={(e) =>
                  setMinServiceDaysThreshold(
                    Math.max(1, Math.min(10000, Number(e.target.value))),
                  )
                }
                className="w-full rounded-lg border border-midnight-200 bg-white px-4 py-2.5 text-sm text-midnight-800 focus:border-veteran-500 focus:ring-2 focus:ring-veteran-200 outline-none transition-all"
              />
              {isServiceDaysThresholdExceeded && (
                <Alert variant="error" className="mt-3">
                  You have {MOCK_EDUCATION.serviceDays} qualifying service days,
                  which does not meet the {minServiceDaysThreshold}-day
                  threshold. The proof would fail.
                </Alert>
              )}
            </CardBody>
          </Card>
        )}

        {/* Selective Disclosure */}
        <SelectiveDisclosure
          title={option.disclosureTitle}
          description={option.disclosureDescription}
          fields={option.fields}
          onSubmit={(disclosedKeys) =>
            handleProofSubmit(selectedProof, disclosedKeys)
          }
          isGeneratingProof={
            proofState === 'preparing' ||
            proofState === 'proving' ||
            proofState === 'submitting'
          }
          proofType={option.proofType}
        />

        {/* Proof Status */}
        <ProofStatus
          state={proofState}
          txHash={txHash || undefined}
          error={proofError || undefined}
          onReset={reset}
        />

        {/* Success banner */}
        {proofState === 'confirmed' && (
          <Alert variant="success" title="Proof Generated Successfully">
            Your <strong>{option.proofType}</strong> proof has been verified
            on-chain. Educational institutions can now verify this credential
            without accessing your private benefit records.
          </Alert>
        )}
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Proof selection view (default)
  // -------------------------------------------------------------------------

  return (
    <div className="py-6 space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-midnight-900">
          Education Benefits
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Generate zero-knowledge proofs for GI Bill and education benefit
          verification. Choose which details to reveal while keeping the rest
          private.
        </p>
      </div>

      {/* Connected wallet */}
      <Card>
        <CardBody>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Connected Wallet</p>
              <p className="font-mono text-sm text-midnight-700 mt-1">
                {address}
              </p>
            </div>
            <Badge variant="success">Connected</Badge>
          </div>
        </CardBody>
      </Card>

      {/* Credential summary */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-midnight-900">
            Your Education Credentials
          </h3>
        </CardHeader>
        <CardBody>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-3 rounded-lg bg-midnight-50 border border-midnight-100">
              <p className="text-xs text-gray-500 mb-1">GI Bill Chapter</p>
              <p className="text-sm font-medium text-midnight-800">
                {GI_BILL_CHAPTER_LABELS[MOCK_EDUCATION.giBillChapter]}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-veteran-50 border border-veteran-100">
              <p className="text-xs text-gray-500 mb-1">Remaining Months</p>
              <p className="text-sm font-medium text-veteran-800">
                {remainingMonths} of {MOCK_EDUCATION.totalMonthsEntitled}
              </p>
            </div>
            <div className="p-3 rounded-lg bg-midnight-50 border border-midnight-100">
              <p className="text-xs text-gray-500 mb-1">Eligibility</p>
              <p className="text-sm font-medium text-midnight-800">
                {MOCK_EDUCATION.eligibilityPercentage}%
              </p>
            </div>
            <div className="p-3 rounded-lg bg-veteran-50 border border-veteran-100">
              <p className="text-xs text-gray-500 mb-1">Service Days</p>
              <p className="text-sm font-medium text-veteran-800">
                {MOCK_EDUCATION.serviceDays.toLocaleString()} days
              </p>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Info alert */}
      <Alert variant="info" title="Selective Disclosure">
        Each proof type reveals only the minimum information needed. Start with
        the most restrictive proof that satisfies the verifier&apos;s
        requirements to maximize your privacy.
      </Alert>

      {/* Proof option cards grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {PROOF_OPTIONS.map((option, index) => {
          const isCompleted = completedProofs.has(option.key);

          return (
            <Card key={option.key} hover className="relative overflow-hidden">
              {/* Color indicator */}
              <div
                className={`absolute top-0 left-0 w-1 h-full ${
                  option.color === 'veteran'
                    ? 'bg-veteran-500'
                    : 'bg-midnight-500'
                }`}
              />

              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        option.color === 'veteran'
                          ? 'bg-veteran-100 text-veteran-600'
                          : 'bg-midnight-100 text-midnight-600'
                      }`}
                    >
                      {option.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-midnight-900">
                        {option.title}
                      </h3>
                      <p className="text-xs text-gray-500">
                        Proof {index + 1}
                      </p>
                    </div>
                  </div>
                  {isCompleted && <Badge variant="success">Completed</Badge>}
                </div>
              </CardHeader>

              <CardBody className="space-y-4">
                <p className="text-sm text-gray-600">{option.subtitle}</p>

                {/* Revealed fields */}
                <div>
                  <p className="text-xs font-semibold text-veteran-700 uppercase tracking-wider mb-2">
                    Revealed to Verifier
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {option.revealed.map((field) => (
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
                    {option.hidden.map((field) => (
                      <Badge key={field.label} variant="hidden">
                        {field.label}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Select proof button */}
                <Button
                  variant={option.color === 'veteran' ? 'secondary' : 'primary'}
                  size="md"
                  className="w-full mt-2"
                  onClick={() => handleSelectProof(option.key)}
                >
                  {isCompleted ? 'Regenerate Proof' : 'Select Proof'}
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
            <h3 className="font-semibold text-midnight-900">
              Completed Proofs
            </h3>
          </CardHeader>
          <CardBody>
            <div className="space-y-2">
              {PROOF_OPTIONS.filter((o) => completedProofs.has(o.key)).map(
                (option) => (
                  <div
                    key={option.key}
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
                      <span className="text-sm font-medium text-veteran-800">
                        {option.title}
                      </span>
                    </div>
                    <Badge variant="success">Verified</Badge>
                  </div>
                ),
              )}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

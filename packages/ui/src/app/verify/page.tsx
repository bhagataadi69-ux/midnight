'use client';

import React, { useState, useCallback } from 'react';
import { Card, CardBody, CardHeader, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Alert } from '@/components/ui/Alert';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

/* -------------------------------------------------------------------------- */
/*  Types                                                                     */
/* -------------------------------------------------------------------------- */

type VerificationType = 'healthcare' | 'education' | 'employment';

interface DisclosedField {
  label: string;
  value: string;
  disclosed: boolean;
}

interface VerificationResult {
  verified: boolean;
  veteranId: string;
  verificationType: VerificationType;
  timestamp: string;
  proofHash: string;
  fields: DisclosedField[];
}

/* -------------------------------------------------------------------------- */
/*  Mock data factories                                                       */
/* -------------------------------------------------------------------------- */

function buildMockFields(type: VerificationType): DisclosedField[] {
  switch (type) {
    case 'healthcare':
      return [
        { label: 'Veteran Status', value: 'Confirmed', disclosed: true },
        { label: 'Service-Connected Disability', value: 'Yes', disclosed: true },
        { label: 'Priority Group', value: 'Group 1', disclosed: true },
        { label: 'Eligibility Status', value: 'Eligible', disclosed: true },
        { label: 'Full Name', value: '********', disclosed: false },
        { label: 'Social Security Number', value: '********', disclosed: false },
        { label: 'Date of Birth', value: '********', disclosed: false },
        { label: 'Home Address', value: '********', disclosed: false },
      ];
    case 'education':
      return [
        { label: 'GI Bill Chapter', value: 'Chapter 33 (Post-9/11)', disclosed: true },
        { label: 'Remaining Entitlement', value: '24 months', disclosed: true },
        { label: 'Eligibility Percentage', value: '100%', disclosed: true },
        { label: 'Active Duty Days', value: '> 1095', disclosed: true },
        { label: 'Full Name', value: '********', disclosed: false },
        { label: 'Service Dates', value: '********', disclosed: false },
        { label: 'Unit Assignment', value: '********', disclosed: false },
      ];
    case 'employment':
      return [
        { label: 'Veteran Status', value: 'Confirmed', disclosed: true },
        { label: 'Discharge Status', value: 'Honorable', disclosed: true },
        { label: 'Security Clearance Held', value: 'Yes', disclosed: true },
        { label: 'Service Branch', value: 'U.S. Army', disclosed: true },
        { label: 'Rank at Separation', value: '********', disclosed: false },
        { label: 'Full Name', value: '********', disclosed: false },
        { label: 'MOS / Rating', value: '********', disclosed: false },
        { label: 'Conduct Record', value: '********', disclosed: false },
      ];
  }
}

function generateProofHash(): string {
  const bytes = new Array(32)
    .fill(0)
    .map(() => Math.floor(Math.random() * 256).toString(16).padStart(2, '0'))
    .join('');
  return '0x' + bytes;
}

/* -------------------------------------------------------------------------- */
/*  Icons                                                                     */
/* -------------------------------------------------------------------------- */

function CheckIcon() {
  return (
    <svg
      className="w-5 h-5 text-green-500 flex-shrink-0"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg
      className="w-5 h-5 text-gray-400 flex-shrink-0"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
      />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg
      className="w-10 h-10 text-veteran-500"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.5}
        d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
      />
    </svg>
  );
}

function SearchIcon() {
  return (
    <svg
      className="w-5 h-5 text-gray-400"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
      />
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/*  Verification-type metadata                                                */
/* -------------------------------------------------------------------------- */

const VERIFICATION_TYPE_META: Record<
  VerificationType,
  { label: string; description: string; icon: React.ReactNode }
> = {
  healthcare: {
    label: 'Healthcare',
    description: 'Verify VA healthcare eligibility and service-connected disability status',
    icon: (
      <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
        />
      </svg>
    ),
  },
  education: {
    label: 'Education',
    description: 'Verify GI Bill chapter, entitlement, and eligibility percentage',
    icon: (
      <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M12 14l9-5-9-5-9 5 9 5zM12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
        />
      </svg>
    ),
  },
  employment: {
    label: 'Employment',
    description: 'Verify veteran status, discharge classification, and clearance eligibility',
    icon: (
      <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2}
          d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
        />
      </svg>
    ),
  },
};

/* -------------------------------------------------------------------------- */
/*  Page component                                                            */
/* -------------------------------------------------------------------------- */

export default function VerifyPage() {
  const [veteranId, setVeteranId] = useState('');
  const [verificationType, setVerificationType] = useState<VerificationType>('healthcare');
  const [isVerifying, setIsVerifying] = useState(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = useCallback(() => {
    const trimmed = veteranId.trim();

    if (!trimmed) {
      setError('Please enter a veteran ID or transaction hash.');
      return;
    }

    if (!/^0x[0-9a-fA-F]+$/.test(trimmed) && !/^[0-9a-fA-F]{8,}$/.test(trimmed)) {
      setError(
        'Invalid format. Please enter a hex string (e.g. 0x1a2b3c...) or a transaction hash.'
      );
      return;
    }

    setError(null);
    setResult(null);
    setIsVerifying(true);

    // Simulate on-chain proof verification with a ~2 second delay
    setTimeout(() => {
      const isNotVerified = trimmed.toLowerCase().startsWith('0x00');

      if (isNotVerified) {
        setResult({
          verified: false,
          veteranId: trimmed,
          verificationType,
          timestamp: new Date().toISOString(),
          proofHash: generateProofHash(),
          fields: [],
        });
      } else {
        setResult({
          verified: true,
          veteranId: trimmed,
          verificationType,
          timestamp: new Date().toISOString(),
          proofHash: generateProofHash(),
          fields: buildMockFields(verificationType),
        });
      }

      setIsVerifying(false);
    }, 2000);
  }, [veteranId, verificationType]);

  const handleReset = () => {
    setVeteranId('');
    setResult(null);
    setError(null);
    setIsVerifying(false);
  };

  /* ---------------------------------------------------------------------- */
  /*  Render                                                                 */
  /* ---------------------------------------------------------------------- */

  return (
    <div className="py-6 space-y-8 max-w-3xl mx-auto">
      {/* Page header */}
      <div className="flex items-center gap-4">
        <ShieldIcon />
        <div>
          <h1 className="text-2xl font-bold text-midnight-900">
            Service Provider Verification Portal
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            Verify veteran credentials using on-chain zero-knowledge proofs &mdash; no
            sensitive data is ever revealed.
          </p>
        </div>
      </div>

      {/* ZK explainer */}
      <Alert variant="info" title="How Zero-Knowledge Verification Works">
        When a veteran registers on the Midnight blockchain, their private data is stored as
        a cryptographic commitment. During verification, a ZK proof confirms the veteran
        meets your criteria (e.g., service-connected disability, honorable discharge) without
        disclosing any underlying personal information. You receive only the disclosed fields
        the veteran has authorized &mdash; everything else remains privately locked on-chain.
      </Alert>

      {/* Verification form */}
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-midnight-900">Verify a Veteran</h2>
          <p className="text-xs text-gray-500 mt-0.5">
            Enter the veteran&apos;s on-chain identifier or proof transaction hash, then
            select the verification type.
          </p>
        </CardHeader>

        <CardBody className="space-y-5">
          {/* Veteran ID input */}
          <div>
            <label
              htmlFor="veteranId"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Veteran ID or Transaction Hash
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <SearchIcon />
              </div>
              <input
                id="veteranId"
                type="text"
                placeholder="0x1a2b3c4d... or transaction hash"
                className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm font-mono placeholder:text-gray-400 focus:ring-2 focus:ring-midnight-500 focus:border-midnight-500 transition-colors"
                value={veteranId}
                onChange={(e) => {
                  setVeteranId(e.target.value);
                  if (error) setError(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleVerify();
                }}
                disabled={isVerifying}
              />
            </div>
            <p className="mt-1 text-xs text-gray-400">
              Hex string starting with 0x. Use <span className="font-mono">0x00...</span> to
              simulate a not-verified result.
            </p>
          </div>

          {/* Verification type dropdown */}
          <div>
            <label
              htmlFor="verificationType"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              Verification Type
            </label>
            <select
              id="verificationType"
              className="w-full px-3 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-midnight-500 focus:border-midnight-500 transition-colors"
              value={verificationType}
              onChange={(e) => setVerificationType(e.target.value as VerificationType)}
              disabled={isVerifying}
            >
              {(Object.keys(VERIFICATION_TYPE_META) as VerificationType[]).map((key) => (
                <option key={key} value={key}>
                  {VERIFICATION_TYPE_META[key].label} &mdash;{' '}
                  {VERIFICATION_TYPE_META[key].description}
                </option>
              ))}
            </select>
          </div>

          {/* Selected type preview */}
          <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
            {VERIFICATION_TYPE_META[verificationType].icon}
            <div>
              <p className="text-sm font-medium text-midnight-800">
                {VERIFICATION_TYPE_META[verificationType].label} Verification
              </p>
              <p className="text-xs text-gray-500">
                {VERIFICATION_TYPE_META[verificationType].description}
              </p>
            </div>
          </div>

          {/* Error display */}
          {error && <Alert variant="error">{error}</Alert>}
        </CardBody>

        <CardFooter className="flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            disabled={isVerifying}
          >
            Clear
          </Button>
          <Button
            variant="primary"
            size="lg"
            onClick={handleVerify}
            isLoading={isVerifying}
            disabled={isVerifying || !veteranId.trim()}
          >
            {isVerifying ? 'Verifying On-Chain...' : 'Verify'}
          </Button>
        </CardFooter>
      </Card>

      {/* Loading state */}
      {isVerifying && (
        <Card>
          <CardBody className="py-12">
            <LoadingSpinner size="lg" text="Checking on-chain ZK proof... This may take a moment." />
          </CardBody>
        </Card>
      )}

      {/* Verification results */}
      {result && !isVerifying && (
        <div className="space-y-6">
          {/* Status banner */}
          <Card className={result.verified ? 'border-green-200' : 'border-red-200'}>
            <CardBody>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {result.verified ? (
                    <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center">
                      <svg
                        className="w-7 h-7 text-green-600"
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
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                      <svg
                        className="w-7 h-7 text-red-600"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M6 18L18 6M6 6l12 12"
                        />
                      </svg>
                    </div>
                  )}
                  <div>
                    <h3 className="text-lg font-semibold text-midnight-900">
                      {result.verified ? 'Verification Successful' : 'Verification Failed'}
                    </h3>
                    <p className="text-sm text-gray-500 mt-0.5">
                      {result.verified
                        ? 'The on-chain ZK proof is valid. Disclosed fields are shown below.'
                        : 'No valid proof found for the provided identifier. The veteran may not be registered or the ID may be incorrect.'}
                    </p>
                  </div>
                </div>
                <Badge variant={result.verified ? 'success' : 'danger'} className="text-sm px-3 py-1">
                  {result.verified ? 'Verified' : 'Not Verified'}
                </Badge>
              </div>
            </CardBody>
          </Card>

          {/* Proof metadata */}
          <Card>
            <CardHeader>
              <h3 className="font-semibold text-midnight-900">Proof Details</h3>
            </CardHeader>
            <CardBody>
              <div className="grid sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">Veteran ID</span>
                  <p className="font-mono text-midnight-700 mt-0.5 break-all">
                    {result.veteranId}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Verification Type</span>
                  <p className="mt-0.5">
                    <Badge variant="info">
                      {VERIFICATION_TYPE_META[result.verificationType].label}
                    </Badge>
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Proof Hash</span>
                  <p className="font-mono text-midnight-700 mt-0.5 break-all text-xs">
                    {result.proofHash}
                  </p>
                </div>
                <div>
                  <span className="text-gray-500">Verified At</span>
                  <p className="text-midnight-700 mt-0.5">
                    {new Date(result.timestamp).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardBody>
          </Card>

          {/* Disclosed / hidden fields */}
          {result.verified && result.fields.length > 0 && (
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-midnight-900">
                    Selectively Disclosed Fields
                  </h3>
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                      Disclosed
                    </span>
                    <span className="flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-gray-400 inline-block" />
                      Private
                    </span>
                  </div>
                </div>
              </CardHeader>
              <CardBody className="p-0">
                <ul className="divide-y divide-gray-100">
                  {result.fields.map((field) => (
                    <li
                      key={field.label}
                      className={`flex items-center justify-between px-6 py-3 ${
                        field.disclosed ? 'bg-white' : 'bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        {field.disclosed ? <CheckIcon /> : <LockIcon />}
                        <span className="text-sm text-midnight-800 font-medium">
                          {field.label}
                        </span>
                      </div>
                      {field.disclosed ? (
                        <Badge variant="revealed">{field.value}</Badge>
                      ) : (
                        <Badge variant="hidden">ZK Protected</Badge>
                      )}
                    </li>
                  ))}
                </ul>
              </CardBody>
              <CardFooter>
                <p className="text-xs text-gray-500">
                  Fields marked &ldquo;ZK Protected&rdquo; are secured by zero-knowledge
                  proofs on the Midnight blockchain. Only the veteran can choose to reveal
                  them through a new selective-disclosure proof.
                </p>
              </CardFooter>
            </Card>
          )}

          {/* Not-verified guidance */}
          {!result.verified && (
            <Alert variant="warning" title="What to do next?">
              The provided identifier did not match any valid on-chain proof. Please
              double-check the veteran ID or transaction hash. If the veteran recently
              registered, their proof may still be pending confirmation on the Midnight
              network.
            </Alert>
          )}

          {/* Action buttons */}
          <div className="flex items-center justify-center gap-4">
            <Button variant="outline" onClick={handleReset}>
              Verify Another
            </Button>
            {result.verified && (
              <Button
                variant="ghost"
                onClick={() => {
                  const data = JSON.stringify(result, null, 2);
                  const blob = new Blob([data], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `verification-${result.veteranId.slice(0, 10)}-${Date.now()}.json`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                Download Report
              </Button>
            )}
          </div>
        </div>
      )}

      {/* How it works section */}
      {!result && !isVerifying && (
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-midnight-900">How It Works</h2>
          </CardHeader>
          <CardBody>
            <div className="grid sm:grid-cols-3 gap-6">
              <div className="text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-midnight-100 text-midnight-600 flex items-center justify-center mx-auto font-bold text-sm">
                  1
                </div>
                <h4 className="text-sm font-semibold text-midnight-800">
                  Enter Identifier
                </h4>
                <p className="text-xs text-gray-500">
                  Paste the veteran&apos;s on-chain ID or the proof transaction hash they
                  provide to you.
                </p>
              </div>
              <div className="text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-midnight-100 text-midnight-600 flex items-center justify-center mx-auto font-bold text-sm">
                  2
                </div>
                <h4 className="text-sm font-semibold text-midnight-800">
                  On-Chain Verification
                </h4>
                <p className="text-xs text-gray-500">
                  The system checks the Midnight blockchain for a valid zero-knowledge
                  proof matching your criteria.
                </p>
              </div>
              <div className="text-center space-y-2">
                <div className="w-10 h-10 rounded-full bg-veteran-100 text-veteran-600 flex items-center justify-center mx-auto font-bold text-sm">
                  3
                </div>
                <h4 className="text-sm font-semibold text-midnight-800">
                  Receive Results
                </h4>
                <p className="text-xs text-gray-500">
                  View disclosed fields authorized by the veteran. Private data
                  remains cryptographically protected at all times.
                </p>
              </div>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}

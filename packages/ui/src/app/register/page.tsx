'use client';

import React, { useState } from 'react';
import { Card, CardBody, CardHeader, CardFooter } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { useWalletContext } from '@/context/WalletContext';
import { useContractContext } from '@/context/ContractContext';
import { useProofGeneration } from '@/hooks/useProofGeneration';
import { ProofStatus } from '@/components/disclosure/ProofStatus';
import { storePrivateData } from '@/lib/private-data-vault';
import {
  ServiceBranch,
  RankCategory,
  DischargeStatus,
  SERVICE_BRANCH_LABELS,
  RANK_CATEGORY_LABELS,
  DISCHARGE_STATUS_LABELS,
} from '@veteran-support/api';

type Step = 'service' | 'details' | 'review' | 'submit';

export default function RegisterPage() {
  const { isConnected, address } = useWalletContext();
  const { isInitialized, providers, contractAddresses } = useContractContext();
  const proof = useProofGeneration();
  const [step, setStep] = useState<Step>('service');

  // Form state
  const [formData, setFormData] = useState({
    serviceBranch: ServiceBranch.ARMY,
    rank: RankCategory.ENLISTED,
    dischargeStatus: DischargeStatus.HONORABLE,
    serviceStartDate: '',
    serviceEndDate: '',
  });

  if (!isConnected) {
    return (
      <div className="py-12 space-y-6">
        <h1 className="text-2xl font-bold text-midnight-900">
          Register Credentials
        </h1>
        <Alert variant="warning" title="Wallet Not Connected">
          Please connect your Lace wallet to register your veteran credentials.
        </Alert>
      </div>
    );
  }

  const updateField = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    await proof.execute(async () => {
      const privateData = {
        secretKey: Array.from(crypto.getRandomValues(new Uint8Array(32))),
        serviceBranch: formData.serviceBranch,
        rank: formData.rank,
        dischargeStatus: formData.dischargeStatus,
        serviceStartDate: Math.floor(new Date(formData.serviceStartDate).getTime() / 86400000),
        serviceEndDate: Math.floor(new Date(formData.serviceEndDate).getTime() / 86400000),
        randomness: Array.from(crypto.getRandomValues(new Uint8Array(32))),
      };

      // Encrypt and store private data for future proofs
      if (address) {
        await storePrivateData('veteranPrivateData', privateData, address);
      }

      // TODO: When contracts are compiled and deployed, wire this to:
      // VeteranIdentityService.registerVeteran(privateData)
      // Currently using mock path since SDK deps aren't available in browser yet.
      const mockHash = '0xMOCK_' + Date.now().toString(16) + '_' +
        Array.from(crypto.getRandomValues(new Uint8Array(8)))
          .map(b => b.toString(16).padStart(2, '0')).join('');
      return { txHash: mockHash };
    });
  };

  return (
    <div className="py-6 space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold text-midnight-900">
          Register Veteran Credentials
        </h1>
        <p className="text-sm text-gray-500 mt-1">
          Your details are stored as cryptographic commitments. No one can see
          them without your explicit consent.
        </p>
      </div>

      {/* Progress indicator */}
      <div className="flex items-center gap-2">
        {(['service', 'details', 'review', 'submit'] as Step[]).map(
          (s, i) => (
            <React.Fragment key={s}>
              <div
                className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium cursor-pointer ${
                  step === s
                    ? 'bg-midnight-100 text-midnight-700'
                    : i <
                      ['service', 'details', 'review', 'submit'].indexOf(step)
                    ? 'bg-veteran-100 text-veteran-700'
                    : 'bg-gray-100 text-gray-500'
                }`}
                onClick={() => {
                  if (
                    i <=
                    ['service', 'details', 'review', 'submit'].indexOf(step)
                  ) {
                    setStep(s);
                  }
                }}
              >
                <span>{i + 1}.</span>
                <span className="capitalize">{s}</span>
              </div>
              {i < 3 && (
                <div className="flex-1 h-px bg-gray-200" />
              )}
            </React.Fragment>
          )
        )}
      </div>

      {/* Step 1: Service Info */}
      {step === 'service' && (
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-midnight-900">
              Service Information
            </h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Service Branch
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-midnight-500 focus:border-midnight-500"
                value={formData.serviceBranch}
                onChange={(e) =>
                  updateField('serviceBranch', Number(e.target.value))
                }
              >
                {Object.entries(SERVICE_BRANCH_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Rank Category
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-midnight-500 focus:border-midnight-500"
                value={formData.rank}
                onChange={(e) => updateField('rank', Number(e.target.value))}
              >
                {Object.entries(RANK_CATEGORY_LABELS).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service Start Date
                </label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-midnight-500 focus:border-midnight-500"
                  value={formData.serviceStartDate}
                  onChange={(e) =>
                    updateField('serviceStartDate', e.target.value)
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Service End Date
                </label>
                <input
                  type="date"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-midnight-500 focus:border-midnight-500"
                  value={formData.serviceEndDate}
                  onChange={(e) =>
                    updateField('serviceEndDate', e.target.value)
                  }
                />
              </div>
            </div>
          </CardBody>
          <CardFooter>
            <Button
              variant="primary"
              onClick={() => setStep('details')}
              disabled={!formData.serviceStartDate || !formData.serviceEndDate}
            >
              Next: Discharge Details
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Step 2: Discharge Details */}
      {step === 'details' && (
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-midnight-900">
              Discharge Details
            </h2>
          </CardHeader>
          <CardBody className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Discharge Status
              </label>
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-midnight-500 focus:border-midnight-500"
                value={formData.dischargeStatus}
                onChange={(e) =>
                  updateField('dischargeStatus', Number(e.target.value))
                }
              >
                {Object.entries(DISCHARGE_STATUS_LABELS).map(
                  ([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  )
                )}
              </select>
            </div>

            <Alert variant="info">
              This information will be stored as a cryptographic commitment on
              Midnight blockchain. Only you can choose to reveal specific fields
              later.
            </Alert>
          </CardBody>
          <CardFooter className="flex gap-3">
            <Button variant="ghost" onClick={() => setStep('service')}>
              Back
            </Button>
            <Button variant="primary" onClick={() => setStep('review')}>
              Next: Review
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Step 3: Review */}
      {step === 'review' && (
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-midnight-900">
              Review Your Credentials
            </h2>
          </CardHeader>
          <CardBody className="space-y-3">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Service Branch:</span>
                <p className="font-medium">
                  {SERVICE_BRANCH_LABELS[formData.serviceBranch as ServiceBranch]}
                </p>
              </div>
              <div>
                <span className="text-gray-500">Rank Category:</span>
                <p className="font-medium">
                  {RANK_CATEGORY_LABELS[formData.rank as RankCategory]}
                </p>
              </div>
              <div>
                <span className="text-gray-500">Discharge Status:</span>
                <p className="font-medium">
                  {DISCHARGE_STATUS_LABELS[formData.dischargeStatus as DischargeStatus]}
                </p>
              </div>
              <div>
                <span className="text-gray-500">Service Period:</span>
                <p className="font-medium">
                  {formData.serviceStartDate} to {formData.serviceEndDate}
                </p>
              </div>
            </div>

            <Alert variant="warning" title="Privacy Notice">
              After submission, these details will be converted into a
              zero-knowledge commitment. The raw data stays on your device and
              is never sent to the blockchain.
            </Alert>
          </CardBody>
          <CardFooter className="flex gap-3">
            <Button variant="ghost" onClick={() => setStep('details')}>
              Back
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setStep('submit');
                handleSubmit();
              }}
            >
              Register on Midnight
            </Button>
          </CardFooter>
        </Card>
      )}

      {/* Step 4: Submit / Status */}
      {step === 'submit' && (
        <div className="space-y-4">
          <ProofStatus
            state={proof.state}
            txHash={proof.txHash || undefined}
            error={proof.error || undefined}
            onReset={() => {
              proof.reset();
              setStep('review');
            }}
          />

          {proof.state === 'confirmed' && (
            <Alert variant="success" title="Registration Complete">
              Your veteran credentials have been registered on Midnight
              blockchain. You can now generate selective disclosure proofs for
              healthcare, education, and employment benefits.
            </Alert>
          )}
        </div>
      )}
    </div>
  );
}

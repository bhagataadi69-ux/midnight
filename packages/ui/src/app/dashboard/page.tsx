'use client';

import React from 'react';
import Link from 'next/link';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { useWalletContext } from '@/context/WalletContext';

const benefitCards = [
  {
    title: 'Healthcare',
    description: 'VA healthcare eligibility verification',
    href: '/healthcare',
    icon: (
      <svg className="w-6 h-6 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
    proofs: ['Eligibility', 'Priority Tier', 'Disability', 'Combat Veteran'],
  },
  {
    title: 'Education',
    description: 'GI Bill and education benefit verification',
    href: '/education',
    icon: (
      <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zM12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
      </svg>
    ),
    proofs: ['GI Bill Chapter', 'Remaining Months', 'Eligibility %', 'Service Days'],
  },
  {
    title: 'Employment',
    description: 'Employment credential verification',
    href: '/employment',
    icon: (
      <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    proofs: ['Veteran Status', 'Honorable Discharge', 'Branch & Rank', 'Clearance'],
  },
];

export default function DashboardPage() {
  const { isConnected, address } = useWalletContext();

  if (!isConnected) {
    return (
      <div className="py-12 space-y-6">
        <h1 className="text-2xl font-bold text-midnight-900">Dashboard</h1>
        <Alert variant="warning" title="Wallet Not Connected">
          Please connect your Lace wallet to access your veteran dashboard.
        </Alert>
      </div>
    );
  }

  return (
    <div className="py-6 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-midnight-900">Dashboard</h1>
          <p className="text-sm text-gray-500 mt-1">
            Manage your veteran credentials and benefit verifications
          </p>
        </div>
        <Link href="/register">
          <Button variant="primary">Register Credentials</Button>
        </Link>
      </div>

      {/* Wallet Info */}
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

      {/* Benefit Cards */}
      <div>
        <h2 className="text-lg font-semibold text-midnight-900 mb-4">
          Available Benefits
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {benefitCards.map((card) => (
            <Link key={card.href} href={card.href}>
              <Card hover className="h-full">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    {card.icon}
                    <div>
                      <h3 className="font-semibold text-midnight-900">
                        {card.title}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {card.description}
                      </p>
                    </div>
                  </div>
                </CardHeader>
                <CardBody>
                  <p className="text-xs text-gray-500 mb-2">
                    Available proofs:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {card.proofs.map((proof) => (
                      <Badge key={proof} variant="info">
                        {proof}
                      </Badge>
                    ))}
                  </div>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-lg font-semibold text-midnight-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link href="/register">
            <Card hover>
              <CardBody className="text-center py-6">
                <svg className="w-8 h-8 text-midnight-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
                </svg>
                <p className="text-sm font-medium">Register</p>
              </CardBody>
            </Card>
          </Link>
          <Link href="/healthcare">
            <Card hover>
              <CardBody className="text-center py-6">
                <svg className="w-8 h-8 text-red-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <p className="text-sm font-medium">Prove Eligibility</p>
              </CardBody>
            </Card>
          </Link>
          <Link href="/education">
            <Card hover>
              <CardBody className="text-center py-6">
                <svg className="w-8 h-8 text-blue-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l9-5-9-5-9 5 9 5z" />
                </svg>
                <p className="text-sm font-medium">GI Bill Proof</p>
              </CardBody>
            </Card>
          </Link>
          <Link href="/verify">
            <Card hover>
              <CardBody className="text-center py-6">
                <svg className="w-8 h-8 text-veteran-500 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm font-medium">Verify Someone</p>
              </CardBody>
            </Card>
          </Link>
        </div>
      </div>
    </div>
  );
}

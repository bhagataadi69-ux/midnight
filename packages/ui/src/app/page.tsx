'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Card, CardBody } from '@/components/ui/Card';
import { useWalletContext } from '@/context/WalletContext';

const features = [
  {
    title: 'Healthcare Benefits',
    description:
      'Prove your eligibility for VA healthcare without revealing your disability rating, service details, or medical information.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
      </svg>
    ),
    href: '/healthcare',
    color: 'text-red-500',
  },
  {
    title: 'Education (GI Bill)',
    description:
      'Verify your GI Bill eligibility and remaining benefit months to educational institutions without exposing your complete service record.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 14l9-5-9-5-9 5 9 5zM12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
      </svg>
    ),
    href: '/education',
    color: 'text-blue-500',
  },
  {
    title: 'Employment Verification',
    description:
      'Share verified veteran status with employers using tiered disclosure. Prove honorable discharge or clearance level without revealing everything.',
    icon: (
      <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    ),
    href: '/employment',
    color: 'text-green-500',
  },
];

const howItWorks = [
  {
    step: '1',
    title: 'Connect Wallet',
    description: 'Connect your Lace wallet configured for Midnight TestNet.',
  },
  {
    step: '2',
    title: 'Register Credentials',
    description:
      'Enter your service details privately. They are stored as cryptographic commitments on-chain.',
  },
  {
    step: '3',
    title: 'Choose What to Reveal',
    description:
      'Select exactly which attributes to disclose for each benefit verification.',
  },
  {
    step: '4',
    title: 'Generate ZK Proof',
    description:
      'A zero-knowledge proof is generated locally, proving your claim without exposing hidden data.',
  },
];

export default function LandingPage() {
  const { isConnected, connect, isConnecting } = useWalletContext();

  return (
    <div className="space-y-16 py-8">
      {/* Hero */}
      <section className="text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-midnight-50 rounded-full border border-midnight-200">
          <div className="w-2 h-2 rounded-full bg-midnight-500" />
          <span className="text-sm text-midnight-700 font-medium">
            Built on Midnight Blockchain
          </span>
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold text-midnight-950 leading-tight">
          Veteran Benefits,{' '}
          <span className="text-veteran-600">Your Privacy</span>
        </h1>

        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          Access healthcare, education, and employment benefits while
          controlling exactly what service details you disclose. Powered by
          zero-knowledge proofs on Midnight blockchain.
        </p>

        <div className="flex justify-center gap-4">
          {isConnected ? (
            <Link href="/dashboard">
              <Button variant="primary" size="lg">
                Go to Dashboard
              </Button>
            </Link>
          ) : (
            <Button
              variant="primary"
              size="lg"
              onClick={connect}
              isLoading={isConnecting}
            >
              Connect Lace Wallet
            </Button>
          )}
          <Link href="/verify">
            <Button variant="outline" size="lg">
              Service Provider Portal
            </Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section>
        <h2 className="text-2xl font-bold text-center text-midnight-900 mb-8">
          Benefit Services
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((feature) => (
            <Link key={feature.href} href={feature.href}>
              <Card hover className="h-full">
                <CardBody className="space-y-4">
                  <div className={feature.color}>{feature.icon}</div>
                  <h3 className="text-lg font-semibold text-midnight-900">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-600">{feature.description}</p>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white rounded-2xl p-8 border border-gray-100">
        <h2 className="text-2xl font-bold text-center text-midnight-900 mb-8">
          How It Works
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {howItWorks.map((item) => (
            <div key={item.step} className="text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-midnight-100 text-midnight-700 font-bold flex items-center justify-center mx-auto">
                {item.step}
              </div>
              <h3 className="font-semibold text-midnight-900">{item.title}</h3>
              <p className="text-sm text-gray-600">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Privacy callout */}
      <section className="bg-midnight-950 text-white rounded-2xl p-8 text-center space-y-4">
        <h2 className="text-2xl font-bold">Your Data Never Leaves Your Device</h2>
        <p className="text-gray-300 max-w-2xl mx-auto">
          All private data is processed locally using Midnight&apos;s proof server.
          Zero-knowledge proofs verify your eligibility without ever exposing
          your sensitive service details to anyone — not even the blockchain.
        </p>
        <div className="flex justify-center gap-8 pt-4 text-sm text-gray-400">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-veteran-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Client-side proofs
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-veteran-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Selective disclosure
          </div>
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-veteran-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            On-chain verification
          </div>
        </div>
      </section>
    </div>
  );
}

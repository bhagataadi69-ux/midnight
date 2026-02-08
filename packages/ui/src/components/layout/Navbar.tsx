'use client';

import React from 'react';
import Link from 'next/link';
import { WalletConnect } from '../wallet/WalletConnect';

export function Navbar() {
  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-midnight-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">VS</span>
            </div>
            <span className="text-xl font-bold text-midnight-900">
              VeteranSupport
            </span>
          </Link>

          {/* Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/dashboard"
              className="text-sm font-medium text-gray-600 hover:text-midnight-600 transition-colors"
            >
              Dashboard
            </Link>
            <Link
              href="/healthcare"
              className="text-sm font-medium text-gray-600 hover:text-midnight-600 transition-colors"
            >
              Healthcare
            </Link>
            <Link
              href="/education"
              className="text-sm font-medium text-gray-600 hover:text-midnight-600 transition-colors"
            >
              Education
            </Link>
            <Link
              href="/employment"
              className="text-sm font-medium text-gray-600 hover:text-midnight-600 transition-colors"
            >
              Employment
            </Link>
            <Link
              href="/verify"
              className="text-sm font-medium text-gray-600 hover:text-midnight-600 transition-colors"
            >
              Verify
            </Link>
          </div>

          {/* Wallet */}
          <WalletConnect />
        </div>
      </div>
    </nav>
  );
}

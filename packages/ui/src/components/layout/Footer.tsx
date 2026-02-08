import React from 'react';

export function Footer() {
  return (
    <footer className="bg-midnight-950 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* About */}
          <div>
            <h3 className="text-white font-semibold mb-3">VeteranSupport</h3>
            <p className="text-sm text-gray-400">
              A privacy-first platform built on Midnight blockchain, enabling
              veterans to access benefits while controlling disclosure of their
              service details through zero-knowledge proofs.
            </p>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-white font-semibold mb-3">Services</h3>
            <ul className="space-y-2 text-sm">
              <li>Healthcare Benefit Verification</li>
              <li>GI Bill Education Benefits</li>
              <li>Employment Credential Proofs</li>
              <li>Selective Disclosure</li>
            </ul>
          </div>

          {/* Tech */}
          <div>
            <h3 className="text-white font-semibold mb-3">Built With</h3>
            <ul className="space-y-2 text-sm">
              <li>Midnight Blockchain</li>
              <li>Compact Smart Contracts</li>
              <li>Zero-Knowledge Proofs</li>
              <li>Lace Wallet</li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-800 text-center text-xs text-gray-500">
          VeteranSupport &mdash; Privacy-preserving veteran services on Midnight
          TestNet
        </div>
      </div>
    </footer>
  );
}

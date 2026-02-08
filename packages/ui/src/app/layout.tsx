import type { Metadata } from 'next';
import './globals.css';
import { WalletProvider } from '@/context/WalletContext';
import { ContractProvider } from '@/context/ContractContext';
import { Navbar } from '@/components/layout/Navbar';
import { Sidebar } from '@/components/layout/Sidebar';
import { Footer } from '@/components/layout/Footer';

export const metadata: Metadata = {
  title: 'VeteranSupport - Privacy-First Veteran Services',
  description:
    'Access veteran benefits while controlling disclosure of your service details through zero-knowledge proofs on Midnight blockchain.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-gray-50">
        <WalletProvider>
          <ContractProvider>
            <Navbar />
            <div className="flex flex-1">
              <Sidebar />
              <main className="flex-1 lg:ml-64 pt-4 pb-8">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
                  {children}
                </div>
              </main>
            </div>
            <Footer />
          </ContractProvider>
        </WalletProvider>
      </body>
    </html>
  );
}

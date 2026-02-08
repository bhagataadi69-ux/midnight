// Network configuration constants
export const CONTRACT_ADDRESSES = {
  veteranIdentity: process.env.NEXT_PUBLIC_VETERAN_IDENTITY_CONTRACT || '',
  healthcare: process.env.NEXT_PUBLIC_HEALTHCARE_CONTRACT || '',
  education: process.env.NEXT_PUBLIC_EDUCATION_CONTRACT || '',
  employment: process.env.NEXT_PUBLIC_EMPLOYMENT_CONTRACT || '',
};

export const NETWORK_CONFIG = {
  networkId: 'testnet',
  name: 'Midnight TestNet',
};

// ============================================================================
// Contract Deployer
// Deploys all 4 contracts to Midnight TestNet in the correct order.
// ============================================================================

import { deployContract } from '@midnight-ntwrk/midnight-js-contracts';
import type { AppProviders } from './providers';

export interface DeploymentResult {
  contractAddress: string;
  txHash: string;
}

export interface AllDeployments {
  veteranIdentity: DeploymentResult;
  healthcare: DeploymentResult;
  education: DeploymentResult;
  employment: DeploymentResult;
}

/** Deploy the veteran identity contract */
export async function deployVeteranIdentity(
  providers: AppProviders,
  authorityKey: Uint8Array
): Promise<DeploymentResult> {
  const result = await deployContract(providers, {
    privateStateKey: 'veteranIdentity',
    contract: require('@veteran-support/contracts/managed/veteran-identity'),
    initialState: { authorityKey },
  });

  return {
    contractAddress: result.deployTxData.public.contractAddress,
    txHash: result.deployTxData.public.txHash,
  };
}

/** Deploy the healthcare contract */
export async function deployHealthcare(
  providers: AppProviders,
  identityContractAddr: Uint8Array
): Promise<DeploymentResult> {
  const result = await deployContract(providers, {
    privateStateKey: 'healthcare',
    contract: require('@veteran-support/contracts/managed/healthcare'),
    initialState: { identityAddr: identityContractAddr },
  });

  return {
    contractAddress: result.deployTxData.public.contractAddress,
    txHash: result.deployTxData.public.txHash,
  };
}

/** Deploy the education contract */
export async function deployEducation(
  providers: AppProviders,
  maxMonths: number = 36
): Promise<DeploymentResult> {
  const result = await deployContract(providers, {
    privateStateKey: 'education',
    contract: require('@veteran-support/contracts/managed/education'),
    initialState: { maxMonths: BigInt(maxMonths) },
  });

  return {
    contractAddress: result.deployTxData.public.contractAddress,
    txHash: result.deployTxData.public.txHash,
  };
}

/** Deploy the employment contract */
export async function deployEmployment(
  providers: AppProviders
): Promise<DeploymentResult> {
  const result = await deployContract(providers, {
    privateStateKey: 'employment',
    contract: require('@veteran-support/contracts/managed/employment'),
    initialState: {},
  });

  return {
    contractAddress: result.deployTxData.public.contractAddress,
    txHash: result.deployTxData.public.txHash,
  };
}

/**
 * Deploy all contracts in order.
 * Identity must be deployed first since healthcare references it.
 */
export async function deployAll(
  providers: AppProviders,
  authorityKey: Uint8Array
): Promise<AllDeployments> {
  console.log('Deploying VeteranIdentity contract...');
  const veteranIdentity = await deployVeteranIdentity(providers, authorityKey);
  console.log(`  Address: ${veteranIdentity.contractAddress}`);

  console.log('Deploying Healthcare contract...');
  const identityAddrBytes = new TextEncoder().encode(veteranIdentity.contractAddress);
  const healthcare = await deployHealthcare(providers, identityAddrBytes);
  console.log(`  Address: ${healthcare.contractAddress}`);

  console.log('Deploying Education contract...');
  const education = await deployEducation(providers);
  console.log(`  Address: ${education.contractAddress}`);

  console.log('Deploying Employment contract...');
  const employment = await deployEmployment(providers);
  console.log(`  Address: ${employment.contractAddress}`);

  console.log('\nAll contracts deployed successfully!');
  console.log('\nAdd these to your .env.local:');
  console.log(`NEXT_PUBLIC_VETERAN_IDENTITY_CONTRACT=${veteranIdentity.contractAddress}`);
  console.log(`NEXT_PUBLIC_HEALTHCARE_CONTRACT=${healthcare.contractAddress}`);
  console.log(`NEXT_PUBLIC_EDUCATION_CONTRACT=${education.contractAddress}`);
  console.log(`NEXT_PUBLIC_EMPLOYMENT_CONTRACT=${employment.contractAddress}`);

  return { veteranIdentity, healthcare, education, employment };
}

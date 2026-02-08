/**
 * Private Data Vault
 * Encrypts/decrypts veteran private data in localStorage using AES-GCM.
 * Key is derived from the wallet address via PBKDF2 so data is tied to the connected wallet.
 */

const ITERATIONS = 100_000;
const KEY_LENGTH = 256;

async function deriveKey(walletAddress: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(walletAddress),
    'PBKDF2',
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
    keyMaterial,
    { name: 'AES-GCM', length: KEY_LENGTH },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypt and store data in localStorage.
 * @param storageKey - The localStorage key to store under
 * @param data - The object to encrypt
 * @param walletAddress - The wallet address used to derive the encryption key
 */
export async function storePrivateData(
  storageKey: string,
  data: object,
  walletAddress: string
): Promise<void> {
  const encoder = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(walletAddress, salt);

  const encrypted = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoder.encode(JSON.stringify(data))
  );

  const payload = {
    salt: Array.from(salt),
    iv: Array.from(iv),
    data: Array.from(new Uint8Array(encrypted)),
  };

  localStorage.setItem(storageKey, JSON.stringify(payload));
}

/**
 * Load and decrypt data from localStorage.
 * @param storageKey - The localStorage key to read from
 * @param walletAddress - The wallet address used to derive the decryption key
 * @returns The decrypted object, or null if not found or decryption fails
 */
export async function loadPrivateData<T = unknown>(
  storageKey: string,
  walletAddress: string
): Promise<T | null> {
  const raw = localStorage.getItem(storageKey);
  if (!raw) return null;

  try {
    const payload = JSON.parse(raw);
    const salt = new Uint8Array(payload.salt);
    const iv = new Uint8Array(payload.iv);
    const encrypted = new Uint8Array(payload.data);
    const key = await deriveKey(walletAddress, salt);

    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      encrypted
    );

    const decoder = new TextDecoder();
    return JSON.parse(decoder.decode(decrypted)) as T;
  } catch {
    // Decryption failed — wrong wallet or corrupted data
    return null;
  }
}

/**
 * Remove private data from localStorage.
 * @param storageKey - The localStorage key to remove
 */
export function clearPrivateData(storageKey: string): void {
  localStorage.removeItem(storageKey);
}

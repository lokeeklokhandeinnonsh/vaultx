import { encodeString, decodeString, generateRandomBytes, bufferToBase64, base64ToBuffer } from './utils';

const AES_GCM_VERSION = 'v1';

/**
 * Encrypts data using AES-256-GCM.
 * The authentication tag is appended to the ciphertext automatically by the Web Crypto API.
 * 
 * @param key The AES-GCM CryptoKey
 * @param plaintext The plaintext string to encrypt
 * @returns A formatted string containing the version, iv, and ciphertext
 */
export async function encryptSymmetric(key: CryptoKey, plaintext: string): Promise<string> {
  const iv = generateRandomBytes(12); // 96-bit IV is recommended for GCM
  const encodedPlaintext = encodeString(plaintext);

  const ciphertextBuffer = await window.crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
      tagLength: 128 // 128-bit authentication tag
    },
    key,
    encodedPlaintext
  );

  const ciphertextBase64 = bufferToBase64(ciphertextBuffer);
  const ivBase64 = bufferToBase64(iv);

  return `${AES_GCM_VERSION}:${ivBase64}:${ciphertextBase64}`;
}

/**
 * Decrypts an AES-256-GCM encrypted payload.
 * 
 * @param key The AES-GCM CryptoKey
 * @param encryptedPayload The formatted encrypted string (`v1:iv:ciphertext`)
 * @returns The decrypted plaintext string
 */
export async function decryptSymmetric(key: CryptoKey, encryptedPayload: string): Promise<string> {
  const parts = encryptedPayload.split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid encrypted payload format');
  }

  const [version, ivBase64, ciphertextBase64] = parts;

  if (version !== AES_GCM_VERSION) {
    throw new Error(`Unsupported encryption version: ${version}`);
  }

  const iv = base64ToBuffer(ivBase64);
  const ciphertextBuffer = base64ToBuffer(ciphertextBase64);

  const decryptedBuffer = await window.crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: iv,
      tagLength: 128
    },
    key,
    ciphertextBuffer
  );

  return decodeString(new Uint8Array(decryptedBuffer));
}

/**
 * Imports a raw key into a CryptoKey for AES-GCM
 */
export async function importSymmetricKey(rawKey: Uint8Array): Promise<CryptoKey> {
  return window.crypto.subtle.importKey(
    'raw',
    rawKey,
    { name: 'AES-GCM' },
    true,
    ['encrypt', 'decrypt']
  );
}

import { encodeString } from './utils';

/**
 * Derives a key using HKDF (HMAC-based Key Derivation Function).
 * Used for deriving the Vault Key, File Keys, etc. from the Master Key.
 *
 * @param parentKey The raw byte array of the parent key (e.g., Master Key)
 * @param salt Optional salt. Can be empty.
 * @param info Application specific info string (e.g., "vaultx-vault-key-derivation")
 * @param length Desired length of the output key in bits (default: 256 for AES-256)
 * @returns The derived key as a CryptoKey (extractable to raw if needed)
 */
export async function deriveKeyHKDF(
  parentKey: Uint8Array,
  salt: Uint8Array,
  info: string,
  length: number = 256
): Promise<CryptoKey> {
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    parentKey,
    { name: 'HKDF' },
    false,
    ['deriveKey', 'deriveBits']
  );

  return window.crypto.subtle.deriveKey(
    {
      name: 'HKDF',
      hash: 'SHA-256',
      salt: salt,
      info: encodeString(info),
    },
    baseKey,
    { name: 'AES-GCM', length },
    true, // extractable, so we can export it if we need raw bytes
    ['encrypt', 'decrypt']
  );
}

/**
 * Convenience to derive and export to raw bytes.
 */
export async function deriveKeyHKDFRaw(
  parentKey: Uint8Array,
  salt: Uint8Array,
  info: string,
  length: number = 256
): Promise<Uint8Array> {
  const key = await deriveKeyHKDF(parentKey, salt, info, length);
  const exported = await window.crypto.subtle.exportKey('raw', key);
  return new Uint8Array(exported);
}

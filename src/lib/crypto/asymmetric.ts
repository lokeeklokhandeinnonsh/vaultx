import { ed25519, x25519 } from '@noble/curves/ed25519.js';
import { generateRandomBytes, bufferToBase64, base64ToBuffer } from './utils';

/**
 * Generates an X25519 Key Pair for Key Exchange
 */
export function generateKeyExchangePair() {
  const privateKey = generateRandomBytes(32);
  const publicKey = x25519.getPublicKey(privateKey);
  return {
    privateKeyBase64: bufferToBase64(privateKey),
    publicKeyBase64: bufferToBase64(publicKey)
  };
}

/**
 * Generates an Ed25519 Key Pair for Digital Signatures
 */
export function generateSignaturePair() {
  const privateKey = generateRandomBytes(32);
  const publicKey = ed25519.getPublicKey(privateKey);
  return {
    privateKeyBase64: bufferToBase64(privateKey),
    publicKeyBase64: bufferToBase64(publicKey)
  };
}

/**
 * Performs Diffie-Hellman Key Exchange to derive a shared secret.
 * 
 * @param myPrivateKeyBase64 My X25519 Private Key
 * @param theirPublicKeyBase64 Their X25519 Public Key
 * @returns The shared secret as a raw Uint8Array
 */
export function deriveSharedSecret(myPrivateKeyBase64: string, theirPublicKeyBase64: string): Uint8Array {
  const priv = base64ToBuffer(myPrivateKeyBase64);
  const pub = base64ToBuffer(theirPublicKeyBase64);
  
  return x25519.getSharedSecret(priv, pub);
}

/**
 * Signs a message using Ed25519.
 */
export function signMessage(privateKeyBase64: string, message: Uint8Array): Uint8Array {
  const priv = base64ToBuffer(privateKeyBase64);
  return ed25519.sign(message, priv);
}

/**
 * Verifies an Ed25519 signature.
 */
export function verifySignature(publicKeyBase64: string, message: Uint8Array, signature: Uint8Array): boolean {
  const pub = base64ToBuffer(publicKeyBase64);
  return ed25519.verify(signature, message, pub);
}

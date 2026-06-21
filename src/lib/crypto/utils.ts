/**
 * Utility functions for Cryptography
 */

// Generate cryptographically secure random bytes
export function generateRandomBytes(length: number): Uint8Array {
  return window.crypto.getRandomValues(new Uint8Array(length));
}

// Convert Uint8Array to Base64
export function bufferToBase64(buffer: Uint8Array | ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

// Convert Base64 to Uint8Array
export function base64ToBuffer(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

// String to Uint8Array
export function encodeString(text: string): Uint8Array {
  return new TextEncoder().encode(text);
}

// Uint8Array to String
export function decodeString(buffer: Uint8Array): string {
  return new TextDecoder().decode(buffer);
}

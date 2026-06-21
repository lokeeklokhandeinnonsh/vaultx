# Cryptography Architecture Document

## 1. Overview
The VaultX cryptographic architecture is designed to guarantee zero-knowledge properties. All encryption, decryption, and key derivation processes occur exclusively on the client device.

## 2. Key Hierarchy & Derivation
- **Master Password:** The user's primary secret, never transmitted to the server.
- **Master Key Generation:**
  - Algorithm: Argon2id (WebAssembly / Web Crypto API)
  - Inputs: Master Password + Salt (stored on server, retrieved during pre-auth).
  - Output: 256-bit Master Key.
- **Vault Key Derivation:**
  - Algorithm: HKDF (HMAC-based Key Derivation Function)
  - Inputs: Master Key + Vault-specific Salt.
  - Output: 256-bit Vault Encryption Key.
- **Additional Keys:** File Key, Share Key, Device Key, and Recovery Key derived via HKDF from appropriate parent keys.

## 3. Data Encryption
- **Symmetric Encryption:** AES-256-GCM is used for encrypting vault items, secure notes, and files.
  - Generates a unique 96-bit Initialization Vector (IV) for each encryption operation.
  - Appends an authentication tag to ensure ciphertext integrity.
- **Payload Structure:** `version:iv:ciphertext:auth_tag`.

## 4. Public Key Cryptography (Sharing Engine)
- **Key Exchange:** X25519 is used for establishing shared secrets between users without transmitting private keys.
- **Digital Signatures:** Ed25519 is used for verifying the authenticity of messages and vault modifications.
- **Share Flow:** To share an item, User A encrypts the Item Key using User B's public X25519 key. User B decrypts the Item Key using their private X25519 key, then uses the Item Key to decrypt the item.

## 5. Web Crypto API Constraints
- The implementation strictly relies on the native `window.crypto.subtle` API to prevent supply chain attacks on cryptographic libraries, falling back to secure WASM modules only for algorithms not natively supported (e.g., Argon2id).

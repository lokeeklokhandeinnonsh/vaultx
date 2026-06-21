import { useState, useCallback } from 'react';
import { encryptSymmetric, decryptSymmetric, deriveKeyHKDF, deriveMasterKey } from '@/lib/crypto';

export function useVaultEncryption() {
  const [masterKey, setMasterKey] = useState<Uint8Array | null>(null);
  const [vaultKey, setVaultKey] = useState<CryptoKey | null>(null);

  const initKeys = useCallback(async (password: string, salt: string) => {
    // 1. Derive Master Key
    const derivedMasterKey = await deriveMasterKey(password, salt);
    setMasterKey(derivedMasterKey);

    // 2. Derive Vault Key (HKDF)
    const emptySalt = new Uint8Array(0); // Vault key salt can be empty or stored securely
    const derivedVaultKey = await deriveKeyHKDF(derivedMasterKey, emptySalt, 'vaultx-vault-key');
    setVaultKey(derivedVaultKey);

    // 3. (Optional) Derive Auth Key for login
    const authKeyBytes = await deriveKeyHKDF(derivedMasterKey, emptySalt, 'vaultx-auth-key');
    return authKeyBytes;
  }, []);

  const encryptItem = useCallback(async (plaintext: string) => {
    if (!vaultKey) throw new Error('Vault key not initialized');
    return encryptSymmetric(vaultKey, plaintext);
  }, [vaultKey]);

  const decryptItem = useCallback(async (ciphertext: string) => {
    if (!vaultKey) throw new Error('Vault key not initialized');
    return decryptSymmetric(vaultKey, ciphertext);
  }, [vaultKey]);

  return {
    initKeys,
    encryptItem,
    decryptItem,
    isReady: !!vaultKey
  };
}

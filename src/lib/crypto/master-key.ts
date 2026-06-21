import { argon2id } from 'hash-wasm';

/**
 * Derives the Master Key from the Master Password and a unique User Salt using Argon2id.
 * 
 * @param password The plaintext master password
 * @param salt The unique salt for this user (retrieved from server pre-auth)
 * @returns The raw 32-byte (256-bit) Master Key
 */
export async function deriveMasterKey(password: string, salt: string): Promise<Uint8Array> {
  // Argon2id recommended parameters for an interactive login
  const memory = 64 * 1024; // 64 MB
  const iterations = 3;
  const hashLength = 32; // 256 bits

  const hash = await argon2id({
    password: password,
    salt: salt,
    parallelism: 1,
    iterations: iterations,
    memorySize: memory,
    hashLength: hashLength,
    outputType: 'binary'
  });

  return hash;
}

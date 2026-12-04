import { ml_kem768 } from '@noble/post-quantum/ml-kem.js';
import { bytesToBase64, base64ToBytes } from './utils.js';

export interface MLKemKeyPair {
  publicKey: Uint8Array;   // 1184 bytes
  secretKey: Uint8Array;   // 2400 bytes
}

export interface MLKemEncapsulationResult {
  ciphertext: Uint8Array;   // 1088 bytes
  sharedSecret: Uint8Array; // 32 bytes
}

export const ML_KEM_768_CONSTANTS = {
  PUBLIC_KEY_SIZE: 1184,
  SECRET_KEY_SIZE: 2400,
  CIPHERTEXT_SIZE: 1088,
  SHARED_SECRET_SIZE: 32,
  ALGORITHM_NAME: 'ML-KEM-768 (FIPS 203)'
} as const;

/**
 * Generate a new ML-KEM-768 key pair.
 */
export function generateMLKemKeyPair(): MLKemKeyPair {
  const keys = ml_kem768.keygen();
  return {
    publicKey: keys.publicKey,
    secretKey: keys.secretKey
  };
}

/**
 * Encapsulate a shared secret against a recipient's ML-KEM-768 public key.
 */
export function mlKemEncapsulate(recipientPublicKey: Uint8Array): MLKemEncapsulationResult {
  if (recipientPublicKey.length !== ML_KEM_768_CONSTANTS.PUBLIC_KEY_SIZE) {
    throw new Error(
      `Invalid ML-KEM-768 public key size: expected ${ML_KEM_768_CONSTANTS.PUBLIC_KEY_SIZE} bytes, got ${recipientPublicKey.length}`
    );
  }
  const result = ml_kem768.encapsulate(recipientPublicKey);
  return {
    ciphertext: result.cipherText,
    sharedSecret: result.sharedSecret
  };
}

/**
 * Decapsulate an ML-KEM-768 ciphertext using the private secret key to recover the shared secret.
 */
export function mlKemDecapsulate(ciphertext: Uint8Array, secretKey: Uint8Array): Uint8Array {
  if (ciphertext.length !== ML_KEM_768_CONSTANTS.CIPHERTEXT_SIZE) {
    throw new Error(
      `Invalid ML-KEM-768 ciphertext size: expected ${ML_KEM_768_CONSTANTS.CIPHERTEXT_SIZE} bytes, got ${ciphertext.length}`
    );
  }
  if (secretKey.length !== ML_KEM_768_CONSTANTS.SECRET_KEY_SIZE) {
    throw new Error(
      `Invalid ML-KEM-768 secret key size: expected ${ML_KEM_768_CONSTANTS.SECRET_KEY_SIZE} bytes, got ${secretKey.length}`
    );
  }
  return ml_kem768.decapsulate(ciphertext, secretKey);
}

/**
 * Serialization helpers for base64 transport
 */
export function exportMLKemPublicKey(publicKey: Uint8Array): string {
  return bytesToBase64(publicKey);
}

export function importMLKemPublicKey(base64PublicKey: string): Uint8Array {
  const bytes = base64ToBytes(base64PublicKey);
  if (bytes.length !== ML_KEM_768_CONSTANTS.PUBLIC_KEY_SIZE) {
    throw new Error(`Corrupted ML-KEM-768 public key length: ${bytes.length} bytes`);
  }
  return bytes;
}

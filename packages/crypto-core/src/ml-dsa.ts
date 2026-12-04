import { ml_dsa65 } from '@noble/post-quantum/ml-dsa.js';
import { bytesToBase64, base64ToBytes, utf8ToBytes } from './utils.js';

export interface MLDsaKeyPair {
  publicKey: Uint8Array;  // 1952 bytes
  secretKey: Uint8Array;  // 4032 bytes
}

export const ML_DSA_65_CONSTANTS = {
  PUBLIC_KEY_SIZE: 1952,
  SECRET_KEY_SIZE: 4032,
  SIGNATURE_SIZE: 3309,
  ALGORITHM_NAME: 'ML-DSA-65 (FIPS 204 / Dilithium-65)'
} as const;

/**
 * Generate a new ML-DSA-65 identity signing keypair.
 * Each device should generate and persist one keypair for authenticating
 * its public key bundles and signed vault item shares.
 */
export function generateMLDsaKeyPair(): MLDsaKeyPair {
  return ml_dsa65.keygen();
}

/**
 * Sign a message (Uint8Array) using an ML-DSA-65 secret key.
 * API order: sign(message, secretKey) -> signature (3309 bytes)
 */
export function mlDsaSign(message: Uint8Array, secretKey: Uint8Array): Uint8Array {
  if (secretKey.length !== ML_DSA_65_CONSTANTS.SECRET_KEY_SIZE) {
    throw new Error(
      `Invalid ML-DSA-65 secret key size: expected ${ML_DSA_65_CONSTANTS.SECRET_KEY_SIZE}, got ${secretKey.length}`
    );
  }
  return ml_dsa65.sign(message, secretKey);
}

/**
 * Sign a JSON-serializable object as its canonical UTF-8 JSON string.
 * Returns base64-encoded signature.
 */
export function mlDsaSignJson(obj: unknown, secretKey: Uint8Array): string {
  const bytes = utf8ToBytes(JSON.stringify(obj));
  const sig = mlDsaSign(bytes, secretKey);
  return bytesToBase64(sig);
}

/**
 * Verify an ML-DSA-65 signature.
 * API order: verify(signature, message, publicKey) -> boolean
 */
export function mlDsaVerify(
  signature: Uint8Array,
  message: Uint8Array,
  publicKey: Uint8Array
): boolean {
  if (publicKey.length !== ML_DSA_65_CONSTANTS.PUBLIC_KEY_SIZE) {
    throw new Error(
      `Invalid ML-DSA-65 public key size: expected ${ML_DSA_65_CONSTANTS.PUBLIC_KEY_SIZE}, got ${publicKey.length}`
    );
  }
  try {
    return ml_dsa65.verify(signature, message, publicKey);
  } catch {
    return false;
  }
}

/**
 * Verify a base64-encoded signature against a JSON-serializable object.
 */
export function mlDsaVerifyJson(
  obj: unknown,
  signatureBase64: string,
  publicKey: Uint8Array
): boolean {
  try {
    const sig = base64ToBytes(signatureBase64);
    const bytes = utf8ToBytes(JSON.stringify(obj));
    return mlDsaVerify(sig, bytes, publicKey);
  } catch {
    return false;
  }
}

export function exportMLDsaPublicKey(pk: Uint8Array): string {
  return bytesToBase64(pk);
}

export function importMLDsaPublicKey(b64: string): Uint8Array {
  const bytes = base64ToBytes(b64);
  if (bytes.length !== ML_DSA_65_CONSTANTS.PUBLIC_KEY_SIZE) {
    throw new Error(`Corrupted ML-DSA-65 public key length: ${bytes.length}`);
  }
  return bytes;
}

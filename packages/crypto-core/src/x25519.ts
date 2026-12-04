import { x25519 } from '@noble/curves/ed25519.js';
import { bytesToBase64, base64ToBytes } from './utils.js';

export interface X25519KeyPair {
  publicKey: Uint8Array;   // 32 bytes
  secretKey: Uint8Array;   // 32 bytes
}

export const X25519_CONSTANTS = {
  PUBLIC_KEY_SIZE: 32,
  SECRET_KEY_SIZE: 32,
  SHARED_SECRET_SIZE: 32,
  ALGORITHM_NAME: 'X25519 (RFC 7748)'
} as const;

/**
 * Generate a new X25519 Diffie-Hellman key pair.
 */
export function generateX25519KeyPair(): X25519KeyPair {
  return x25519.keygen();
}

/**
 * Compute shared secret using local secret key and peer's public key.
 */
export function x25519ComputeSharedSecret(
  localSecretKey: Uint8Array,
  peerPublicKey: Uint8Array
): Uint8Array {
  if (localSecretKey.length !== X25519_CONSTANTS.SECRET_KEY_SIZE) {
    throw new Error(`Invalid X25519 secret key length: ${localSecretKey.length} bytes`);
  }
  if (peerPublicKey.length !== X25519_CONSTANTS.PUBLIC_KEY_SIZE) {
    throw new Error(`Invalid X25519 public key length: ${peerPublicKey.length} bytes`);
  }
  return x25519.getSharedSecret(localSecretKey, peerPublicKey);
}

export function exportX25519PublicKey(publicKey: Uint8Array): string {
  return bytesToBase64(publicKey);
}

export function importX25519PublicKey(base64Key: string): Uint8Array {
  const bytes = base64ToBytes(base64Key);
  if (bytes.length !== X25519_CONSTANTS.PUBLIC_KEY_SIZE) {
    throw new Error(`Invalid X25519 public key size: ${bytes.length} bytes`);
  }
  return bytes;
}

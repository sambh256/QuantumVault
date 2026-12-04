import { gcm } from '@noble/ciphers/aes.js';
import { randomBytes, bytesToBase64, base64ToBytes, utf8ToBytes, bytesToUtf8 } from './utils.js';

export interface EncryptedData {
  ciphertext: string; // Base64 encoded (includes 16-byte GCM authentication tag)
  nonce: string;      // Base64 encoded (12 bytes)
}

/**
 * Encrypt arbitrary binary or string data using AES-256-GCM.
 * A 12-byte cryptographically secure random nonce is generated for every encryption.
 */
export function encryptAesGcm(
  plaintext: Uint8Array | string,
  key: Uint8Array,
  nonce?: Uint8Array
): EncryptedData {
  if (key.length !== 32) {
    throw new Error(`AES-256 requires a 32-byte key; received ${key.length} bytes.`);
  }

  const chosenNonce = nonce && nonce.length === 12 ? nonce : randomBytes(12);
  const cipher = gcm(key, chosenNonce);
  const dataBytes = typeof plaintext === 'string' ? utf8ToBytes(plaintext) : plaintext;
  const ciphertextBytes = cipher.encrypt(dataBytes);

  return {
    ciphertext: bytesToBase64(ciphertextBytes),
    nonce: bytesToBase64(chosenNonce)
  };
}

/**
 * Decrypt AES-256-GCM ciphertext.
 * Throws an error if authentication fails (tag mismatch) or corrupted data.
 */
export function decryptAesGcm(
  encrypted: EncryptedData,
  key: Uint8Array
): Uint8Array {
  if (key.length !== 32) {
    throw new Error(`AES-256 requires a 32-byte key; received ${key.length} bytes.`);
  }

  const nonceBytes = base64ToBytes(encrypted.nonce);
  const ciphertextBytes = base64ToBytes(encrypted.ciphertext);
  const cipher = gcm(key, nonceBytes);

  return cipher.decrypt(ciphertextBytes);
}

/**
 * Convenience helper to decrypt directly to UTF-8 string.
 */
export function decryptAesGcmToString(
  encrypted: EncryptedData,
  key: Uint8Array
): string {
  const decryptedBytes = decryptAesGcm(encrypted, key);
  return bytesToUtf8(decryptedBytes);
}

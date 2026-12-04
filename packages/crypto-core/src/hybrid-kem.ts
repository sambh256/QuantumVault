import { sha256 } from '@noble/hashes/sha256.js';
import { hkdf } from '@noble/hashes/hkdf.js';
import { generateMLKemKeyPair, mlKemEncapsulate, mlKemDecapsulate, MLKemKeyPair } from './ml-kem.js';
import { generateX25519KeyPair, x25519ComputeSharedSecret, X25519KeyPair } from './x25519.js';
import { concatBytes, utf8ToBytes, bytesToBase64, base64ToBytes } from './utils.js';

export const HYBRID_KEM_INFO = utf8ToBytes('QuantumVaultSync-Hybrid-KEM-v1');

export interface HybridKeyPair {
  mlKem: MLKemKeyPair;
  x25519: X25519KeyPair;
}

export interface HybridPublicBundle {
  mlKemPublicKey: Uint8Array;
  x25519PublicKey: Uint8Array;
}

export interface HybridSecretBundle {
  mlKemSecretKey: Uint8Array;
  x25519SecretKey: Uint8Array;
}

export interface HybridCiphertexts {
  kemCiphertext: Uint8Array;      // 1088 bytes ML-KEM-768 ciphertext
  ephemeralX25519Pk: Uint8Array;  // 32 bytes Ephemeral X25519 public key
}

export interface EncapsulatedHybridSession {
  sharedKey: Uint8Array;          // 32-byte combined symmetric key derived via HKDF
  ciphertexts: HybridCiphertexts;
}

/**
 * Generate full Hybrid Key Pair (Post-Quantum ML-KEM-768 + Classical X25519)
 */
export function generateHybridKeyPair(): HybridKeyPair {
  return {
    mlKem: generateMLKemKeyPair(),
    x25519: generateX25519KeyPair()
  };
}

/**
 * Encapsulate a shared secret against a recipient's hybrid public key bundle.
 * Defense-in-depth: If ML-KEM is ever broken by post-quantum advances, X25519 protects against classical adversaries.
 * If X25519 is broken by Shor's quantum algorithm, ML-KEM protects against HNDL quantum adversaries.
 */
export function hybridEncapsulate(
  recipientPublicBundle: HybridPublicBundle
): EncapsulatedHybridSession {
  // 1. Post-Quantum encapsulation
  const { ciphertext: kemCiphertext, sharedSecret: ssKem } = mlKemEncapsulate(
    recipientPublicBundle.mlKemPublicKey
  );

  // 2. Classical ephemeral X25519 ECDH
  const ephemeralX25519 = generateX25519KeyPair();
  const ssX25519 = x25519ComputeSharedSecret(
    ephemeralX25519.secretKey,
    recipientPublicBundle.x25519PublicKey
  );

  // 3. Cryptographic combiner: HKDF-SHA256(IKM = ssKem || ssX25519, info = HYBRID_KEM_INFO)
  const combinedIkm = concatBytes(ssKem, ssX25519);
  const sharedKey = hkdf(sha256, combinedIkm, undefined, HYBRID_KEM_INFO, 32);

  return {
    sharedKey,
    ciphertexts: {
      kemCiphertext,
      ephemeralX25519Pk: ephemeralX25519.publicKey
    }
  };
}

/**
 * Decapsulate the hybrid ciphertexts using local secret keys.
 */
export function hybridDecapsulate(
  ciphertexts: HybridCiphertexts,
  localSecretBundle: HybridSecretBundle
): Uint8Array {
  // 1. Post-Quantum decapsulation
  const ssKem = mlKemDecapsulate(
    ciphertexts.kemCiphertext,
    localSecretBundle.mlKemSecretKey
  );

  // 2. Classical ECDH decapsulation
  const ssX25519 = x25519ComputeSharedSecret(
    localSecretBundle.x25519SecretKey,
    ciphertexts.ephemeralX25519Pk
  );

  // 3. Cryptographic combiner: HKDF-SHA256(IKM = ssKem || ssX25519, info = HYBRID_KEM_INFO)
  const combinedIkm = concatBytes(ssKem, ssX25519);
  return hkdf(sha256, combinedIkm, undefined, HYBRID_KEM_INFO, 32);
}

/**
 * Helpers for base64 serialization of ciphertexts
 */
export function serializeHybridCiphertexts(ciphertexts: HybridCiphertexts): {
  kemCiphertext: string;
  ephemeralX25519Pk: string;
} {
  return {
    kemCiphertext: bytesToBase64(ciphertexts.kemCiphertext),
    ephemeralX25519Pk: bytesToBase64(ciphertexts.ephemeralX25519Pk)
  };
}

export function deserializeHybridCiphertexts(serialized: {
  kemCiphertext: string;
  ephemeralX25519Pk: string;
}): HybridCiphertexts {
  return {
    kemCiphertext: base64ToBytes(serialized.kemCiphertext),
    ephemeralX25519Pk: base64ToBytes(serialized.ephemeralX25519Pk)
  };
}

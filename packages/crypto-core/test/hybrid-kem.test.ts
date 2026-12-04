import { test, describe } from 'node:test';
import assert from 'node:assert';
import {
  generateHybridKeyPair,
  hybridEncapsulate,
  hybridDecapsulate,
  serializeHybridCiphertexts,
  deserializeHybridCiphertexts
} from '../dist/hybrid-kem.js';
import { encryptAesGcm, decryptAesGcmToString } from '../dist/aes-gcm.js';

describe('Hybrid Post-Quantum KEM (ML-KEM-768 + X25519)', () => {
  test('derives identical 256-bit symmetric key between initiator and responder', () => {
    // 1. Responder (e.g., New Device) creates hybrid keypair
    const responderKeys = generateHybridKeyPair();

    const responderPublicBundle = {
      mlKemPublicKey: responderKeys.mlKem.publicKey,
      x25519PublicKey: responderKeys.x25519.publicKey
    };

    // 2. Initiator (e.g., Primary Device) encapsulates
    const { sharedKey: initiatorKey, ciphertexts } = hybridEncapsulate(responderPublicBundle);

    assert.strictEqual(initiatorKey.length, 32, 'Derived hybrid key must be 32 bytes (256 bits)');

    // 3. Responder decapsulates
    const responderSecretBundle = {
      mlKemSecretKey: responderKeys.mlKem.secretKey,
      x25519SecretKey: responderKeys.x25519.secretKey
    };

    const responderKey = hybridDecapsulate(ciphertexts, responderSecretBundle);

    assert.deepStrictEqual(
      responderKey,
      initiatorKey,
      'Responder and initiator must derive identical shared key'
    );

    // 4. Test encrypting a vault sync key using the hybrid key
    const vaultMasterKey = 'super-secret-vault-master-key-xyz-12345';
    const encryptedVaultKey = encryptAesGcm(vaultMasterKey, initiatorKey);
    const decryptedVaultKey = decryptAesGcmToString(encryptedVaultKey, responderKey);

    assert.strictEqual(decryptedVaultKey, vaultMasterKey);
  });

  test('correctly serializes and deserializes hybrid ciphertexts', () => {
    const responderKeys = generateHybridKeyPair();
    const { ciphertexts } = hybridEncapsulate({
      mlKemPublicKey: responderKeys.mlKem.publicKey,
      x25519PublicKey: responderKeys.x25519.publicKey
    });

    const serialized = serializeHybridCiphertexts(ciphertexts);
    assert.strictEqual(typeof serialized.kemCiphertext, 'string');
    assert.strictEqual(typeof serialized.ephemeralX25519Pk, 'string');

    const deserialized = deserializeHybridCiphertexts(serialized);
    assert.deepStrictEqual(deserialized.kemCiphertext, ciphertexts.kemCiphertext);
    assert.deepStrictEqual(deserialized.ephemeralX25519Pk, ciphertexts.ephemeralX25519Pk);
  });
});

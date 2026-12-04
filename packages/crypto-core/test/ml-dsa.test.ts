import { test, describe } from 'node:test';
import assert from 'node:assert';
import {
  generateMLDsaKeyPair,
  mlDsaSign,
  mlDsaVerify,
  mlDsaSignJson,
  mlDsaVerifyJson,
  ML_DSA_65_CONSTANTS,
  exportMLDsaPublicKey,
  importMLDsaPublicKey
} from '../dist/ml-dsa.js';

describe('NIST FIPS 204 ML-DSA-65 (Dilithium-65)', () => {
  test('generates keypairs with exact FIPS 204 parameters', () => {
    const kp = generateMLDsaKeyPair();
    assert.strictEqual(
      kp.publicKey.length,
      ML_DSA_65_CONSTANTS.PUBLIC_KEY_SIZE,
      'Public key must be 1,952 bytes'
    );
    assert.strictEqual(
      kp.secretKey.length,
      ML_DSA_65_CONSTANTS.SECRET_KEY_SIZE,
      'Secret key must be 4,032 bytes'
    );
  });

  test('signs binary message and verifies successfully', () => {
    const kp = generateMLDsaKeyPair();
    const message = new TextEncoder().encode('QuantumVaultSync-Device-Attestation-v1');
    const signature = mlDsaSign(message, kp.secretKey);

    assert.strictEqual(
      signature.length,
      ML_DSA_65_CONSTANTS.SIGNATURE_SIZE,
      'ML-DSA-65 signature must be 3,309 bytes'
    );

    const isValid = mlDsaVerify(signature, message, kp.publicKey);
    assert.strictEqual(isValid, true, 'Valid signature must verify true');
  });

  test('rejects tampered message', () => {
    const kp = generateMLDsaKeyPair();
    const originalMessage = new TextEncoder().encode('Device-A-Authorized');
    const signature = mlDsaSign(originalMessage, kp.secretKey);

    const tamperedMessage = new TextEncoder().encode('Device-Attacker-Authorized');
    const isValid = mlDsaVerify(signature, tamperedMessage, kp.publicKey);
    assert.strictEqual(isValid, false, 'Tampered message must fail verification');
  });

  test('rejects tampered signature byte', () => {
    const kp = generateMLDsaKeyPair();
    const message = new TextEncoder().encode('Quantum-Sync-Payload');
    const signature = mlDsaSign(message, kp.secretKey);

    // Tamper single byte in signature
    const corruptedSignature = new Uint8Array(signature);
    corruptedSignature[100] ^= 0xff;

    const isValid = mlDsaVerify(corruptedSignature, message, kp.publicKey);
    assert.strictEqual(isValid, false, 'Corrupted signature must fail verification');
  });

  test('signs and verifies JSON payloads via helper', () => {
    const kp = generateMLDsaKeyPair();
    const vaultItem = {
      id: 'item-99',
      title: 'Post-Quantum API Key',
      secret: 'super-secret-token-xyz'
    };

    const sigBase64 = mlDsaSignJson(vaultItem, kp.secretKey);
    assert.ok(sigBase64.length > 0, 'Signature string must be non-empty');

    const isValid = mlDsaVerifyJson(vaultItem, sigBase64, kp.publicKey);
    assert.strictEqual(isValid, true, 'JSON verification must succeed');

    const modifiedItem = { ...vaultItem, secret: 'tampered-token' };
    const isTamperedValid = mlDsaVerifyJson(modifiedItem, sigBase64, kp.publicKey);
    assert.strictEqual(isTamperedValid, false, 'Modified JSON must fail verification');
  });

  test('exports and imports public key cleanly', () => {
    const kp = generateMLDsaKeyPair();
    const exportedB64 = exportMLDsaPublicKey(kp.publicKey);
    const importedBytes = importMLDsaPublicKey(exportedB64);
    assert.deepStrictEqual(importedBytes, kp.publicKey);
  });
});

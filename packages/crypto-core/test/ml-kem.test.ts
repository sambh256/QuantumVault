import { test, describe } from 'node:test';
import assert from 'node:assert';
import {
  generateMLKemKeyPair,
  mlKemEncapsulate,
  mlKemDecapsulate,
  ML_KEM_768_CONSTANTS
} from '../dist/ml-kem.js';

describe('NIST FIPS 203 ML-KEM-768 (Kyber-768)', () => {
  test('generates keypairs with exact FIPS 203 parameters', () => {
    const keypair = generateMLKemKeyPair();
    assert.strictEqual(
      keypair.publicKey.length,
      ML_KEM_768_CONSTANTS.PUBLIC_KEY_SIZE,
      'Public key must be 1,184 bytes'
    );
    assert.strictEqual(
      keypair.secretKey.length,
      ML_KEM_768_CONSTANTS.SECRET_KEY_SIZE,
      'Secret key must be 2,400 bytes'
    );
  });

  test('successfully encapsulates and decapsulates shared secret', () => {
    const receiverKeypair = generateMLKemKeyPair();

    // Sender encapsulates to receiver's public key
    const { ciphertext, sharedSecret: senderSecret } = mlKemEncapsulate(receiverKeypair.publicKey);

    assert.strictEqual(
      ciphertext.length,
      ML_KEM_768_CONSTANTS.CIPHERTEXT_SIZE,
      'Ciphertext must be 1,088 bytes'
    );
    assert.strictEqual(
      senderSecret.length,
      ML_KEM_768_CONSTANTS.SHARED_SECRET_SIZE,
      'Shared secret must be 32 bytes'
    );

    // Receiver decapsulates using secret key
    const receiverSecret = mlKemDecapsulate(ciphertext, receiverKeypair.secretKey);

    assert.deepStrictEqual(
      receiverSecret,
      senderSecret,
      'Decapsulated secret must match encapsulated secret'
    );
  });

  test('fails or yields non-matching secret on tampered ciphertext (IND-CCA2 security)', () => {
    const receiverKeypair = generateMLKemKeyPair();
    const { ciphertext, sharedSecret } = mlKemEncapsulate(receiverKeypair.publicKey);

    // Tamper with one byte of ciphertext
    const tamperedCiphertext = new Uint8Array(ciphertext);
    tamperedCiphertext[42] ^= 0xff;

    const decapsulated = mlKemDecapsulate(tamperedCiphertext, receiverKeypair.secretKey);
    // In ML-KEM / Kyber, CCA2 transform returns a pseudorandom secret rather than throwing,
    // ensuring no timing side-channel or padding oracle.
    assert.notDeepStrictEqual(decapsulated, sharedSecret);
  });
});

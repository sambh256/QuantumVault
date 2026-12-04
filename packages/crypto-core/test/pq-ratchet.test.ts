import { test, describe } from 'node:test';
import assert from 'node:assert';
import {
  initRatchetState,
  ratchetStep,
  ratchetEncrypt,
  ratchetDecrypt,
  serializeRatchetState,
  deserializeRatchetState
} from '../dist/pq-ratchet.js';
import { utf8ToBytes, bytesToUtf8 } from '../dist/utils.js';

describe('Post-Quantum Symmetric KDF Ratchet', () => {
  test('initializes state and steps forward with forward-secrecy', () => {
    const rootKey = new Uint8Array(32);
    rootKey.fill(0x33);

    const state = initRatchetState(rootKey, 'device-a', 'device-b');
    assert.strictEqual(state.messageNumber, 0);

    const msgKey0 = ratchetStep(state);
    assert.strictEqual(state.messageNumber, 1);
    assert.strictEqual(msgKey0.length, 32);

    const msgKey1 = ratchetStep(state);
    assert.strictEqual(state.messageNumber, 2);
    assert.notDeepStrictEqual(
      msgKey0,
      msgKey1,
      'Consecutive message keys must be completely independent'
    );
  });

  test('encrypts and decrypts sequential messages through matching ratchets', () => {
    const sharedSecret = new Uint8Array(32);
    sharedSecret.fill(0x77);

    // Sender and Receiver initialize with same shared secret (e.g. from Hybrid KEM)
    const sender = initRatchetState(sharedSecret, 'alice-laptop', 'alice-phone');
    const receiver = initRatchetState(sharedSecret, 'alice-phone', 'alice-laptop');

    const message1 = 'Updated AWS Root Credentials';
    const message2 = 'New GitHub Personal Access Token';

    // Message 1
    const encrypted1 = ratchetEncrypt(sender, message1);
    const decrypted1 = ratchetDecrypt(receiver, encrypted1);
    assert.strictEqual(bytesToUtf8(decrypted1), message1);

    // Message 2
    const encrypted2 = ratchetEncrypt(sender, message2);
    const decrypted2 = ratchetDecrypt(receiver, encrypted2);
    assert.strictEqual(bytesToUtf8(decrypted2), message2);
  });

  test('serializes and deserializes ratchet state correctly', () => {
    const rootKey = new Uint8Array(32);
    rootKey.fill(0x99);

    const state = initRatchetState(rootKey, 'dev-1', 'dev-2');
    ratchetStep(state);

    const serialized = serializeRatchetState(state);
    const restored = deserializeRatchetState(serialized);

    assert.strictEqual(restored.messageNumber, state.messageNumber);
    assert.strictEqual(restored.deviceId, state.deviceId);
    assert.strictEqual(restored.peerId, state.peerId);
    assert.deepStrictEqual(restored.chainKey, state.chainKey);
  });
});

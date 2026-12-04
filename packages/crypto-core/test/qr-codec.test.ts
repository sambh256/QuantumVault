import { test, describe } from 'node:test';
import assert from 'node:assert';
import { generateHybridKeyPair } from '../dist/hybrid-kem.js';
import { bytesToBase64 } from '../dist/utils.js';
import { encodePairingQR, decodePairingQR } from '../dist/qr-codec.js';
import { PairingQRData } from '../dist/vault-types.js';

describe('QR Pairing Codec', () => {
  test('encodes and decodes valid pairing QR payload', () => {
    const keys = generateHybridKeyPair();

    const qrData: PairingQRData = {
      protocolVersion: 1,
      deviceId: 'dev-12345678',
      deviceName: "Mukherjee's iPhone",
      mlKemPublicKey: bytesToBase64(keys.mlKem.publicKey),
      x25519PublicKey: bytesToBase64(keys.x25519.publicKey),
      timestamp: Date.now()
    };

    const encoded = encodePairingQR(qrData);
    assert.ok(encoded.startsWith('qvs://pair?d='));

    const decoded = decodePairingQR(encoded);
    assert.strictEqual(decoded.deviceId, qrData.deviceId);
    assert.strictEqual(decoded.deviceName, qrData.deviceName);
    assert.strictEqual(decoded.mlKemPublicKey, qrData.mlKemPublicKey);
    assert.strictEqual(decoded.x25519PublicKey, qrData.x25519PublicKey);
  });

  test('rejects corrupted or truncated QR data', () => {
    assert.throws(() => {
      decodePairingQR('invalid-prefix-payload');
    }, /Unrecognized QR code format/);
  });
});

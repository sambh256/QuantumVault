import { test, describe } from 'node:test';
import assert from 'node:assert';
import {
  secureZero,
  withSecureBuffer,
  withSecureKeyAsync,
  SecureBytes,
  generateSecureToken
} from '../dist/secure-memory.js';

describe('Secure Memory Sanitization', () => {
  test('secureZero overwrites memory buffer with zeros', () => {
    const sensitive = new Uint8Array([42, 99, 128, 255, 1, 2, 3]);
    secureZero(sensitive);
    assert.ok(
      sensitive.every((b) => b === 0),
      'All buffer bytes must be overwritten with 0x00'
    );
  });

  test('withSecureBuffer guarantees zeroing on normal return', () => {
    let capturedBufferRef: Uint8Array | null = null;
    const computed = withSecureBuffer(32, (buf) => {
      buf.fill(0x5a);
      capturedBufferRef = buf;
      return 'done';
    });

    assert.strictEqual(computed, 'done');
    assert.ok(capturedBufferRef !== null);
    assert.ok(
      (capturedBufferRef as Uint8Array).every((b) => b === 0),
      'Buffer must be scrubbed after withSecureBuffer block finishes'
    );
  });

  test('withSecureBuffer guarantees zeroing on exception throw', () => {
    let capturedBufferRef: Uint8Array | null = null;
    assert.throws(() => {
      withSecureBuffer(16, (buf) => {
        buf.fill(0xaa);
        capturedBufferRef = buf;
        throw new Error('Simulated crypto error');
      });
    }, /Simulated crypto error/);

    assert.ok(capturedBufferRef !== null);
    assert.ok(
      (capturedBufferRef as Uint8Array).every((b) => b === 0),
      'Buffer must be scrubbed even when an exception is thrown'
    );
  });

  test('SecureBytes cleans up memory on dispose()', () => {
    const rawKey = new Uint8Array([1, 2, 3, 4, 5]);
    const holder = new SecureBytes(rawKey);

    assert.strictEqual(holder.isDisposed, false);
    holder.dispose();
    assert.strictEqual(holder.isDisposed, true);
    assert.ok(rawKey.every((b) => b === 0));
  });

  test('withSecureKeyAsync zeroes key material upon promise resolution', async () => {
    const key = new Uint8Array(32);
    key.fill(0xee);

    const result = await withSecureKeyAsync(key, async (k) => {
      await new Promise((r) => setTimeout(r, 10));
      return k[0];
    });

    assert.strictEqual(result, 0xee);
    assert.ok(key.every((b) => b === 0), 'Async key must be scrubbed');
  });

  test('generateSecureToken produces unguessable hex string', () => {
    const token1 = generateSecureToken(16);
    const token2 = generateSecureToken(16);
    assert.strictEqual(token1.length, 32);
    assert.notStrictEqual(token1, token2);
  });
});

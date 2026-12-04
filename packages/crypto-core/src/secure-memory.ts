/**
 * Secure Memory Sanitization
 *
 * JavaScript's garbage collector does not guarantee when sensitive heap
 * memory is reclaimed. On compromised or shared devices, cold-boot attacks
 * or memory forensics tools can recover AES keys, master passwords, or private
 * keys from unpaged RAM. These utilities explicitly zero buffers after use.
 */

/**
 * Overwrite a Uint8Array with zeros using a multi-pass strategy to resist
 * dead-code elimination by modern JS engines.
 */
export function secureZero(buffer: Uint8Array): void {
  // Pass 1: Fill with 0xFF
  buffer.fill(0xff);
  // Pass 2: Fill with 0x00 (final state)
  buffer.fill(0x00);
}

/**
 * Execute a callback with a temporary secure buffer that is zeroed immediately
 * on return — even if an exception is thrown.
 *
 * @example
 * const result = withSecureBuffer(32, (tempKey) => {
 *   tempKey.set(derivedKeyBytes);
 *   return encryptAesGcm(plaintext, tempKey);
 * });
 */
export function withSecureBuffer<T>(size: number, fn: (buffer: Uint8Array) => T): T {
  const buffer = new Uint8Array(size);
  try {
    return fn(buffer);
  } finally {
    secureZero(buffer);
  }
}

/**
 * Execute an async callback with secure key material that is zeroed on completion.
 */
export async function withSecureKeyAsync<T>(
  keyMaterial: Uint8Array,
  fn: (key: Uint8Array) => Promise<T>
): Promise<T> {
  try {
    return await fn(keyMaterial);
  } finally {
    secureZero(keyMaterial);
  }
}

/**
 * SecureBytes — wraps sensitive key material with explicit disposal.
 * Compatible with the TC39 Explicit Resource Management proposal (`using` keyword).
 *
 * @example
 * const secure = new SecureBytes(derivedKey);
 * // ... use secure.data ...
 * secure.dispose(); // zeros the buffer
 */
export class SecureBytes {
  public readonly data: Uint8Array;
  private _disposed = false;

  constructor(data: Uint8Array) {
    this.data = data;
  }

  /** Zero the buffer and mark as disposed. */
  dispose(): void {
    if (!this._disposed) {
      secureZero(this.data);
      this._disposed = true;
    }
  }

  /** Support for `Symbol.dispose` (TC39 Explicit Resource Management) */
  [Symbol.dispose](): void {
    this.dispose();
  }

  get isDisposed(): boolean {
    return this._disposed;
  }
}

/**
 * Generate a cryptographically secure random string suitable for session IDs
 * and pairing tokens — using the Web Crypto API.
 */
export function generateSecureToken(byteLength: number = 32): string {
  const bytes = new Uint8Array(byteLength);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    const nodeCrypto = require('crypto');
    nodeCrypto.randomFillSync(bytes);
  }
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

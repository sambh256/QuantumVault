import { argon2idAsync, argon2id } from '@noble/hashes/argon2.js';
import { randomBytes } from './utils.js';

export interface Argon2Options {
  memoryCost?: number; // In KiB, e.g. 65536 = 64 MB
  timeCost?: number;   // Number of iterations
  parallelism?: number;
  outputLen?: number;  // Default 32 bytes (256-bit AES key)
}

export const DEFAULT_ARGON2_PARAMS: Required<Argon2Options> = {
  memoryCost: 65536, // 64 MB
  timeCost: 3,       // 3 passes
  parallelism: 4,    // 4 threads/lanes
  outputLen: 32      // 256 bits
};

// Fast parameters for testing & benchmarking
export const FAST_ARGON2_PARAMS: Required<Argon2Options> = {
  memoryCost: 4096,  // 4 MB
  timeCost: 2,
  parallelism: 1,
  outputLen: 32
};

export async function deriveKeyFromPassword(
  password: string | Uint8Array,
  salt?: Uint8Array,
  options?: Argon2Options
): Promise<{ key: Uint8Array; salt: Uint8Array }> {
  const chosenSalt = salt && salt.length >= 16 ? salt : randomBytes(16);
  const opts = { ...DEFAULT_ARGON2_PARAMS, ...options };

  const key = await argon2idAsync(password, chosenSalt, {
    m: opts.memoryCost,
    t: opts.timeCost,
    p: opts.parallelism,
    dkLen: opts.outputLen
  });

  return { key, salt: chosenSalt };
}

export function deriveKeyFromPasswordSync(
  password: string | Uint8Array,
  salt?: Uint8Array,
  options?: Argon2Options
): { key: Uint8Array; salt: Uint8Array } {
  const chosenSalt = salt && salt.length >= 16 ? salt : randomBytes(16);
  const opts = { ...DEFAULT_ARGON2_PARAMS, ...options };

  const key = argon2id(password, chosenSalt, {
    m: opts.memoryCost,
    t: opts.timeCost,
    p: opts.parallelism,
    dkLen: opts.outputLen
  });

  return { key, salt: chosenSalt };
}

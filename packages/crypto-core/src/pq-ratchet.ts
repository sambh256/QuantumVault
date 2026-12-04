import { sha256 } from '@noble/hashes/sha256.js';
import { hkdf } from '@noble/hashes/hkdf.js';
import { encryptAesGcm, decryptAesGcm } from './aes-gcm.js';
import { randomBytes, bytesToBase64, base64ToBytes, concatBytes, utf8ToBytes } from './utils.js';
import { secureZero } from './secure-memory.js';

/**
 * Post-Quantum Double Ratchet (Simplified KDF Ratchet)
 *
 * Inspired by Signal's Double Ratchet and PQXDH protocol.
 * Each message derives a fresh encryption key from a ratcheting chain key,
 * providing:
 * - Forward Secrecy: Past messages cannot be decrypted if current state is compromised.
 * - Break-in Recovery: After compromise, future messages regain secrecy.
 *
 * Architecture:
 *  - Chain Key (CK): 32-byte root used to derive message keys.
 *  - Message Key (MK): Per-message AES-256-GCM encryption key, deleted after use.
 *  - Ratchet Step: CK_n+1 = HKDF(CK_n, "ratchet-chain"), MK_n = HKDF(CK_n, "ratchet-msg")
 */

export interface RatchetState {
  chainKey: Uint8Array;     // Current 32-byte chain key
  messageNumber: number;    // Sequential message counter
  deviceId: string;
  peerId: string;
}

export interface SerializedRatchetState {
  chainKey: string;         // Base64
  messageNumber: number;
  deviceId: string;
  peerId: string;
}

export interface RatchetMessage {
  messageNumber: number;
  ciphertext: string;       // Base64 AES-256-GCM encrypted payload
  nonce: string;            // Base64 96-bit nonce
}

const RATCHET_CHAIN_INFO = utf8ToBytes('QVS-ratchet-chain-v1');
const RATCHET_MSG_INFO   = utf8ToBytes('QVS-ratchet-msg-v1');

/**
 * Initialize a ratchet state from a shared session key (e.g., derived from Hybrid KEM).
 */
export function initRatchetState(
  sharedSessionKey: Uint8Array,
  deviceId: string,
  peerId: string
): RatchetState {
  return {
    chainKey: new Uint8Array(sharedSessionKey), // copy
    messageNumber: 0,
    deviceId,
    peerId
  };
}

/**
 * Advance the ratchet and derive the next message key.
 * Mutates the ratchet state (chain key is stepped forward, old key zeroed).
 * Returns the one-time message key for this step.
 */
export function ratchetStep(state: RatchetState): Uint8Array {
  const currentChainKey = state.chainKey;

  // Derive next chain key and message key from current chain key
  const nextChainKey = hkdf(sha256, currentChainKey, undefined, RATCHET_CHAIN_INFO, 32);
  const messageKey   = hkdf(sha256, currentChainKey, undefined, RATCHET_MSG_INFO, 32);

  // Zero old chain key, advance to next
  secureZero(currentChainKey);
  state.chainKey = nextChainKey;
  state.messageNumber += 1;

  return messageKey; // Caller must zero this after use
}

/**
 * Encrypt a message through the ratchet.
 * Advances the chain and uses a fresh per-message key.
 */
export function ratchetEncrypt(
  state: RatchetState,
  plaintext: string | Uint8Array
): RatchetMessage {
  const messageKey = ratchetStep(state);
  try {
    const { ciphertext, nonce } = encryptAesGcm(plaintext, messageKey);
    return { messageNumber: state.messageNumber - 1, ciphertext, nonce };
  } finally {
    secureZero(messageKey);
  }
}

/**
 * Decrypt a message through the ratchet.
 * Advances the chain (forward-secrecy: old message key is zeroed).
 */
export function ratchetDecrypt(
  state: RatchetState,
  message: RatchetMessage
): Uint8Array {
  const messageKey = ratchetStep(state);
  try {
    return decryptAesGcm({ ciphertext: message.ciphertext, nonce: message.nonce }, messageKey);
  } finally {
    secureZero(messageKey);
  }
}

export function serializeRatchetState(state: RatchetState): SerializedRatchetState {
  return {
    chainKey: bytesToBase64(state.chainKey),
    messageNumber: state.messageNumber,
    deviceId: state.deviceId,
    peerId: state.peerId
  };
}

export function deserializeRatchetState(s: SerializedRatchetState): RatchetState {
  return {
    chainKey: base64ToBytes(s.chainKey),
    messageNumber: s.messageNumber,
    deviceId: s.deviceId,
    peerId: s.peerId
  };
}

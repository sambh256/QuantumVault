import { PairingQRData } from './vault-types.js';
import { base64ToBytes, bytesToBase64 } from './utils.js';
import { ML_KEM_768_CONSTANTS } from './ml-kem.js';
import { X25519_CONSTANTS } from './x25519.js';

export const QR_PREFIX = 'qvs://pair?d=';

/**
 * Packs device pairing data into a compact QR payload string.
 */
export function encodePairingQR(data: PairingQRData): string {
  // Validate public keys before packing
  const kemBytes = base64ToBytes(data.mlKemPublicKey);
  const x25519Bytes = base64ToBytes(data.x25519PublicKey);

  if (kemBytes.length !== ML_KEM_768_CONSTANTS.PUBLIC_KEY_SIZE) {
    throw new Error(`Invalid ML-KEM-768 public key length for QR packaging`);
  }
  if (x25519Bytes.length !== X25519_CONSTANTS.PUBLIC_KEY_SIZE) {
    throw new Error(`Invalid X25519 public key length for QR packaging`);
  }

  const jsonStr = JSON.stringify(data);
  const base64Data = bytesToBase64(new TextEncoder().encode(jsonStr));
  return `${QR_PREFIX}${base64Data}`;
}

/**
 * Decodes and validates a QR code string scanned from a secondary device.
 * Supports qvs://pair?d=..., web URLs with ?pair= or #pair=, or raw payloads.
 */
export function decodePairingQR(qrString: string): PairingQRData {
  let base64Payload = '';

  const trimmed = qrString.trim();

  if (trimmed.startsWith(QR_PREFIX)) {
    base64Payload = trimmed.slice(QR_PREFIX.length);
  } else if (trimmed.includes('pair=')) {
    const match = trimmed.match(/[?&#]pair=([^&]+)/);
    if (match) {
      base64Payload = decodeURIComponent(match[1]);
    }
  } else if (trimmed.includes('d=')) {
    const match = trimmed.match(/[?&#]d=([^&]+)/);
    if (match) {
      base64Payload = decodeURIComponent(match[1]);
    }
  } else if (trimmed.startsWith('{')) {
    // Raw JSON string
    const parsed = JSON.parse(trimmed) as PairingQRData;
    validatePairingQRKeys(parsed);
    return parsed;
  } else {
    // Try raw base64
    base64Payload = trimmed;
  }

  if (!base64Payload) {
    throw new Error(`Unrecognized QR code format. Expected ${QR_PREFIX} or web link.`);
  }

  try {
    const rawBytes = base64ToBytes(base64Payload);
    const jsonStr = new TextDecoder().decode(rawBytes);
    const parsed = JSON.parse(jsonStr) as PairingQRData;

    if (parsed.protocolVersion !== 1) {
      throw new Error(`Unsupported protocol version: ${parsed.protocolVersion}`);
    }

    validatePairingQRKeys(parsed);
    return parsed;
  } catch (err: any) {
    if (err.message && err.message.includes('Invalid ML-KEM-768')) {
      throw err;
    }
    throw new Error(`Unrecognized QR code format: ${err.message || 'invalid payload'}`);
  }
}

function validatePairingQRKeys(parsed: PairingQRData): void {
  const kemBytes = base64ToBytes(parsed.mlKemPublicKey);
  const x25519Bytes = base64ToBytes(parsed.x25519PublicKey);

  if (kemBytes.length !== ML_KEM_768_CONSTANTS.PUBLIC_KEY_SIZE) {
    throw new Error(
      `Invalid ML-KEM-768 key in QR payload: expected ${ML_KEM_768_CONSTANTS.PUBLIC_KEY_SIZE} bytes, got ${kemBytes.length}`
    );
  }

  if (x25519Bytes.length !== X25519_CONSTANTS.PUBLIC_KEY_SIZE) {
    throw new Error(
      `Invalid X25519 key in QR payload: expected ${X25519_CONSTANTS.PUBLIC_KEY_SIZE} bytes, got ${x25519Bytes.length}`
    );
  }
}

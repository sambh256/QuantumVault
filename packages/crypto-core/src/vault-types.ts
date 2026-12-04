export type VaultCategory = 'login' | 'secure_note' | 'credit_card' | 'api_credential' | 'identity';

export interface VaultAttachment {
  id: string;
  name: string;
  mimeType: string;
  size: number;
  data: string; // Base64 file bytes; encrypted together with the vault payload.
}

export interface VaultEntry {
  id: string;
  title: string;
  category: VaultCategory;
  username?: string;
  password?: string;
  url?: string;
  notes?: string;
  fields?: Record<string, string>;
  favorite?: boolean;
  attachments?: VaultAttachment[];
  createdAt: number;
  updatedAt: number;
}

export interface VaultData {
  version: number;
  items: VaultEntry[];
  exportedAt: number;
}

export interface EncryptedPayload {
  version: number;
  ciphertext: string; // Base64
  nonce: string;      // Base64 (12 bytes for AES-GCM)
  salt?: string;      // Base64 (for Argon2 key derivation)
  kdfParams?: {
    memoryCost: number;
    timeCost: number;
    parallelism: number;
  };
}

export interface DeviceKeyBundle {
  deviceId: string;
  deviceName: string;
  mlKemPublicKey: string;   // Base64 (1184 bytes raw)
  x25519PublicKey: string;  // Base64 (32 bytes raw)
  createdAt: number;
}

export interface PairingQRData {
  protocolVersion: 1;
  sessionId?: string;
  deviceId: string;
  deviceName: string;
  mlKemPublicKey: string;   // Base64
  x25519PublicKey: string;  // Base64
  timestamp: number;
}

export interface EncapsulatedVaultResponse {
  kemCiphertext: string;      // Base64 (1088 bytes raw ML-KEM-768 ciphertext)
  ephemeralX25519Pk: string;  // Base64 (32 bytes raw)
  encryptedVaultKey: string;  // Base64 (AES-256-GCM encrypted vault sync key)
  nonce: string;              // Base64 (12 bytes)
}

// ─── Enhanced types for ML-DSA-65 signed bundles ─────────────────────────────

export interface DeviceSigningBundle {
  deviceId: string;
  deviceName: string;
  mlKemPublicKey: string;   // Base64 (1184 bytes)
  x25519PublicKey: string;  // Base64 (32 bytes)
  mlDsaPublicKey: string;   // Base64 (1952 bytes ML-DSA-65 signing key)
  signature: string;        // Base64 ML-DSA-65 self-attestation signature
  createdAt: number;
}

export interface SignedVaultItem {
  item: VaultEntry;
  signature: string;        // Base64 ML-DSA-65 signature over JSON(item)
  signerDeviceId: string;
  signerDsaPublicKey: string; // Base64 ML-DSA-65 public key of signer
  timestamp: number;
}

// ─── CRDT Item types for conflict-free multi-device editing ──────────────────

export interface CRDTVaultItem {
  id: string;
  lamportClock: number;     // Logical clock for ordering concurrent edits
  deviceId: string;         // Last-write device
  payload: VaultEntry;
  vectorClock: Record<string, number>; // deviceId -> logical clock
  tombstone?: boolean;      // Soft-delete flag
}

export interface CRDTVaultState {
  version: number;
  items: Record<string, CRDTVaultItem>;
  deviceClocks: Record<string, number>;
}

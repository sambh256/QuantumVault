import {
  EncryptedPayload,
  bytesToBase64,
  base64ToBytes,
  generateHybridKeyPair,
  generateMLDsaKeyPair,
  secureZero
} from '@quantum-vault/crypto-core';

const STORAGE_KEYS = {
  ENCRYPTED_VAULT: 'qvs_encrypted_vault',
  ENCRYPTED_CRDT: 'qvs_encrypted_crdt',
  DEVICE_ID: 'qvs_device_id',
  DEVICE_NAME: 'qvs_device_name',
  ML_KEM_SK: 'qvs_ml_kem_sk',
  ML_KEM_PK: 'qvs_ml_kem_pk',
  X25519_SK: 'qvs_x25519_sk',
  X25519_PK: 'qvs_x25519_pk',
  ML_DSA_PK: 'qvs_ml_dsa_pk',
  ML_DSA_SK: 'qvs_ml_dsa_sk',
  WEBAUTHN_CRED_ID: 'qvs_webauthn_cred_id'
};

export interface LocalDeviceIdentity {
  deviceId: string;
  deviceName: string;
  mlKemKeyPair: {
    publicKey: Uint8Array;
    secretKey: Uint8Array;
  };
  x25519KeyPair: {
    publicKey: Uint8Array;
    secretKey: Uint8Array;
  };
  mlDsaKeyPair: {
    publicKey: Uint8Array;
    secretKey: Uint8Array;
  };
}

export class VaultStorage {
  public static getStoredEncryptedVault(): EncryptedPayload | null {
    const raw = localStorage.getItem(STORAGE_KEYS.ENCRYPTED_VAULT);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  public static saveEncryptedVault(payload: EncryptedPayload): void {
    localStorage.setItem(STORAGE_KEYS.ENCRYPTED_VAULT, JSON.stringify(payload));
  }

  public static getStoredEncryptedCRDT(): EncryptedPayload | null {
    const raw = localStorage.getItem(STORAGE_KEYS.ENCRYPTED_CRDT);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  public static saveEncryptedCRDT(payload: EncryptedPayload): void {
    localStorage.setItem(STORAGE_KEYS.ENCRYPTED_CRDT, JSON.stringify(payload));
  }

  public static getOrCreateDeviceIdentity(): LocalDeviceIdentity {
    let deviceId = localStorage.getItem(STORAGE_KEYS.DEVICE_ID);
    let deviceName = localStorage.getItem(STORAGE_KEYS.DEVICE_NAME);
    const kemPkStr = localStorage.getItem(STORAGE_KEYS.ML_KEM_PK);
    const kemSkStr = localStorage.getItem(STORAGE_KEYS.ML_KEM_SK);
    const x25519PkStr = localStorage.getItem(STORAGE_KEYS.X25519_PK);
    const x25519SkStr = localStorage.getItem(STORAGE_KEYS.X25519_SK);
    const dsaPkStr = localStorage.getItem(STORAGE_KEYS.ML_DSA_PK);
    const dsaSkStr = localStorage.getItem(STORAGE_KEYS.ML_DSA_SK);

    if (
      deviceId &&
      deviceName &&
      kemPkStr &&
      kemSkStr &&
      x25519PkStr &&
      x25519SkStr &&
      dsaPkStr &&
      dsaSkStr
    ) {
      return {
        deviceId,
        deviceName,
        mlKemKeyPair: {
          publicKey: base64ToBytes(kemPkStr),
          secretKey: base64ToBytes(kemSkStr)
        },
        x25519KeyPair: {
          publicKey: base64ToBytes(x25519PkStr),
          secretKey: base64ToBytes(x25519SkStr)
        },
        mlDsaKeyPair: {
          publicKey: base64ToBytes(dsaPkStr),
          secretKey: base64ToBytes(dsaSkStr)
        }
      };
    }

    // Generate fresh device identity (PQ Hybrid KEM + PQ DSA Identity)
    deviceId = `dev-${Math.random().toString(36).substring(2, 10)}`;
    deviceName = `Quantum Client (${navigator.userAgent.includes('Windows') ? 'Windows' : 'Desktop'})`;

    const hybridKeys = generateHybridKeyPair();
    const dsaKeys = generateMLDsaKeyPair();

    localStorage.setItem(STORAGE_KEYS.DEVICE_ID, deviceId);
    localStorage.setItem(STORAGE_KEYS.DEVICE_NAME, deviceName);
    localStorage.setItem(STORAGE_KEYS.ML_KEM_PK, bytesToBase64(hybridKeys.mlKem.publicKey));
    localStorage.setItem(STORAGE_KEYS.ML_KEM_SK, bytesToBase64(hybridKeys.mlKem.secretKey));
    localStorage.setItem(STORAGE_KEYS.X25519_PK, bytesToBase64(hybridKeys.x25519.publicKey));
    localStorage.setItem(STORAGE_KEYS.X25519_SK, bytesToBase64(hybridKeys.x25519.secretKey));
    localStorage.setItem(STORAGE_KEYS.ML_DSA_PK, bytesToBase64(dsaKeys.publicKey));
    localStorage.setItem(STORAGE_KEYS.ML_DSA_SK, bytesToBase64(dsaKeys.secretKey));

    return {
      deviceId,
      deviceName,
      mlKemKeyPair: hybridKeys.mlKem,
      x25519KeyPair: hybridKeys.x25519,
      mlDsaKeyPair: dsaKeys
    };
  }

  // WebAuthn Biometric Support
  public static saveWebAuthnCredential(credentialId: string): void {
    localStorage.setItem(STORAGE_KEYS.WEBAUTHN_CRED_ID, credentialId);
  }

  public static getWebAuthnCredential(): string | null {
    return localStorage.getItem(STORAGE_KEYS.WEBAUTHN_CRED_ID);
  }

  public static clearLocalVault(): void {
    localStorage.removeItem(STORAGE_KEYS.ENCRYPTED_VAULT);
  }
}

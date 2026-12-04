import {
  DeviceKeyBundle,
  DeviceSigningBundle,
  EncapsulatedVaultResponse,
  EncryptedPayload,
  SignedVaultItem
} from '@quantum-vault/crypto-core';

export interface PairingSession {
  sessionId: string;
  createdAt: number;
  expiresAt: number;
  deviceB: {
    deviceId: string;
    deviceName: string;
    mlKemPublicKey: string;
    x25519PublicKey: string;
    mlDsaPublicKey?: string;
  };
  response?: EncapsulatedVaultResponse;
}

export interface SharedItemEnvelope {
  id: string;
  senderDeviceId: string;
  senderDeviceName: string;
  recipientDeviceId: string;
  kemCiphertext: string;
  ephemeralX25519Pk: string;
  encryptedItemPayload: string; // AES-256-GCM encrypted item
  nonce: string;
  signature?: string;          // Optional ML-DSA-65 signature
  timestamp: number;
}

export class MemorySyncStorage {
  private devices = new Map<string, DeviceKeyBundle | DeviceSigningBundle>();
  private pairingSessions = new Map<string, PairingSession>();
  private encryptedVaultBlob: { payload: EncryptedPayload; updatedAt: number } | null = null;
  private encryptedCRDTVaultState: EncryptedPayload | null = null;
  private sharedEnvelopes: SharedItemEnvelope[] = [];

  // Device registry
  public registerDevice(bundle: DeviceKeyBundle | DeviceSigningBundle): void {
    this.devices.set(bundle.deviceId, bundle);
  }

  public getDevice(deviceId: string): (DeviceKeyBundle | DeviceSigningBundle) | undefined {
    return this.devices.get(deviceId);
  }

  public getAllDevices(): (DeviceKeyBundle | DeviceSigningBundle)[] {
    return Array.from(this.devices.values());
  }

  // Pairing Sessions
  public createPairingSession(
    sessionId: string,
    deviceB: PairingSession['deviceB'],
    ttlMs: number = 5 * 60 * 1000
  ): PairingSession {
    const session: PairingSession = {
      sessionId,
      createdAt: Date.now(),
      expiresAt: Date.now() + ttlMs,
      deviceB
    };
    this.pairingSessions.set(sessionId, session);
    return session;
  }

  public getPairingSession(sessionId: string): PairingSession | undefined {
    const session = this.pairingSessions.get(sessionId);
    if (!session) return undefined;
    if (Date.now() > session.expiresAt) {
      this.pairingSessions.delete(sessionId);
      return undefined;
    }
    return session;
  }

  public setPairingResponse(sessionId: string, response: EncapsulatedVaultResponse): boolean {
    const session = this.getPairingSession(sessionId);
    if (!session) return false;
    session.response = response;
    return true;
  }

  // Encrypted Vault
  public saveEncryptedVault(payload: EncryptedPayload): void {
    this.encryptedVaultBlob = {
      payload,
      updatedAt: Date.now()
    };
  }

  public getEncryptedVault(): { payload: EncryptedPayload; updatedAt: number } | null {
    return this.encryptedVaultBlob;
  }

  // CRDT State Sync
  public saveCRDTState(state: EncryptedPayload): void {
    this.encryptedCRDTVaultState = state;
  }

  public getCRDTState(): EncryptedPayload | null {
    return this.encryptedCRDTVaultState;
  }

  // Shared Items
  public addSharedEnvelope(envelope: SharedItemEnvelope): void {
    this.sharedEnvelopes.push(envelope);
  }

  public getSharedEnvelopesForDevice(deviceId: string): SharedItemEnvelope[] {
    return this.sharedEnvelopes.filter((e) => e.recipientDeviceId === deviceId);
  }
}

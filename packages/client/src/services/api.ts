import { EncryptedPayload, EncapsulatedVaultResponse, DeviceKeyBundle } from '@quantum-vault/crypto-core';

export function getSyncServerUrl(): string {
  if (import.meta.env.VITE_SYNC_SERVER_URL) {
    return import.meta.env.VITE_SYNC_SERVER_URL;
  }
  if (typeof window !== 'undefined' && window.location && window.location.hostname) {
    return `http://${window.location.hostname}:8080`;
  }
  return 'http://localhost:8080';
}

export class SyncApiClient {
  public static async getNetworkInfo(): Promise<{ lanIp: string; allIps: string[]; clientPort: number; serverPort: number } | null> {
    try {
      const res = await fetch(`${getSyncServerUrl()}/api/network-info`);
      if (!res.ok) return null;
      return res.json();
    } catch {
      return null;
    }
  }

  public static async checkHealth(): Promise<boolean> {
    try {
      const res = await fetch(`${getSyncServerUrl()}/api/health`);
      return res.ok;
    } catch {
      return false;
    }
  }

  public static async registerDevice(bundle: DeviceKeyBundle): Promise<boolean> {
    try {
      const res = await fetch(`${getSyncServerUrl()}/api/devices/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bundle)
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public static async initiatePairing(data: {
    sessionId: string;
    deviceId: string;
    deviceName: string;
    mlKemPublicKey: string;
    x25519PublicKey: string;
  }): Promise<boolean> {
    const res = await fetch(`${getSyncServerUrl()}/api/pairing/initiate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return res.ok;
  }

  public static async pollPairingStatus(sessionId: string): Promise<{
    isAnswered: boolean;
    response?: EncapsulatedVaultResponse;
  }> {
    const res = await fetch(`${getSyncServerUrl()}/api/pairing/${sessionId}/status`);
    if (!res.ok) throw new Error('Failed to fetch pairing status');
    return res.json();
  }

  public static async respondToPairing(
    sessionId: string,
    response: EncapsulatedVaultResponse
  ): Promise<boolean> {
    const res = await fetch(`${getSyncServerUrl()}/api/pairing/${sessionId}/respond`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(response)
    });
    return res.ok;
  }

  public static async pushEncryptedVault(payload: EncryptedPayload): Promise<boolean> {
    const res = await fetch(`${getSyncServerUrl()}/api/vault/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.ok;
  }

  public static async pullEncryptedVault(): Promise<EncryptedPayload | null> {
    try {
      const res = await fetch(`${getSyncServerUrl()}/api/vault/sync`);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error('Failed to pull vault');
      const data = await res.json();
      return data.payload;
    } catch {
      return null;
    }
  }

  public static async pushEncryptedCRDTState(payload: EncryptedPayload): Promise<boolean> {
    const res = await fetch(`${getSyncServerUrl()}/api/crdt/sync`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    return res.ok;
  }

  public static async pullEncryptedCRDTState(): Promise<EncryptedPayload | null> {
    const res = await fetch(`${getSyncServerUrl()}/api/crdt/sync`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('Failed to pull encrypted CRDT state');
    const data = await res.json();
    return data.payload as EncryptedPayload;
  }
}

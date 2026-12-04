/**
 * WebAuthn / Passkey Biometric Vault Authentication
 *
 * Provides hardware-bound biometric authentication (Windows Hello, Touch ID, Face ID)
 * using the FIDO2 / WebAuthn standard.
 */

export class WebAuthnService {
  public static isAvailable(): boolean {
    return (
      typeof window !== 'undefined' &&
      window.PublicKeyCredential !== undefined &&
      typeof window.PublicKeyCredential === 'function'
    );
  }

  /**
   * Register a new hardware-bound credential for this device.
   */
  public static async registerCredential(userId: string, username: string): Promise<string> {
    if (!this.isAvailable()) {
      throw new Error('WebAuthn / Windows Hello is not supported in this browser.');
    }

    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);

    const userBytes = new TextEncoder().encode(userId);

    const publicKeyCredentialCreationOptions: PublicKeyCredentialCreationOptions = {
      challenge,
      rp: {
        name: 'QuantumVaultSync',
        id: window.location.hostname
      },
      user: {
        id: userBytes,
        name: username,
        displayName: username
      },
      pubKeyCredParams: [
        { alg: -7, type: 'public-key' },  // ES256
        { alg: -257, type: 'public-key' } // RS256
      ],
      authenticatorSelection: {
        authenticatorAttachment: 'platform', // Windows Hello / TouchID / FaceID
        userVerification: 'required',
        residentKey: 'preferred'
      },
      timeout: 60000,
      attestation: 'none'
    };

    const credential = (await navigator.credentials.create({
      publicKey: publicKeyCredentialCreationOptions
    })) as PublicKeyCredential;

    if (!credential) {
      throw new Error('Biometric registration was cancelled.');
    }

    // Convert credential ID to base64 for local storage
    const rawId = new Uint8Array(credential.rawId);
    let binary = '';
    for (let i = 0; i < rawId.byteLength; i++) {
      binary += String.fromCharCode(rawId[i]);
    }
    return btoa(binary);
  }

  /**
   * Authenticate using Windows Hello / TouchID / FaceID.
   */
  public static async authenticate(storedCredIdBase64: string): Promise<boolean> {
    if (!this.isAvailable()) {
      throw new Error('WebAuthn is not supported in this environment.');
    }

    const challenge = new Uint8Array(32);
    crypto.getRandomValues(challenge);

    // Decode stored credential ID
    const binary = atob(storedCredIdBase64);
    const credIdBytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      credIdBytes[i] = binary.charCodeAt(i);
    }

    const publicKeyCredentialRequestOptions: PublicKeyCredentialRequestOptions = {
      challenge,
      allowCredentials: [
        {
          id: credIdBytes,
          type: 'public-key',
          transports: ['internal']
        }
      ],
      userVerification: 'required',
      timeout: 60000
    };

    const assertion = await navigator.credentials.get({
      publicKey: publicKeyCredentialRequestOptions
    });

    return !!assertion;
  }
}

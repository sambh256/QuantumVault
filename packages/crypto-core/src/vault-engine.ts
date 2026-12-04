import { VaultData, VaultEntry, EncryptedPayload } from './vault-types.js';
import { deriveKeyFromPassword, DEFAULT_ARGON2_PARAMS, Argon2Options } from './argon2.js';
import { encryptAesGcm, decryptAesGcmToString } from './aes-gcm.js';
import { bytesToBase64, base64ToBytes, utf8ToBytes } from './utils.js';

export class VaultEngine {
  /**
   * Encrypt in-memory VaultData into an EncryptedPayload blob using a derived 256-bit key.
   */
  public static encryptVaultWithKey(vault: VaultData, aesKey: Uint8Array): { ciphertext: string; nonce: string } {
    const jsonString = JSON.stringify(vault);
    return encryptAesGcm(jsonString, aesKey);
  }

  /**
   * Decrypt EncryptedPayload blob back into VaultData using a 256-bit key.
   */
  public static decryptVaultWithKey(ciphertext: string, nonce: string, aesKey: Uint8Array): VaultData {
    const decryptedJson = decryptAesGcmToString({ ciphertext, nonce }, aesKey);
    return JSON.parse(decryptedJson) as VaultData;
  }

  /**
   * Full vault encryption directly from a master password.
   * Derives key via Argon2id and returns the complete encrypted payload with salt and KDF parameters.
   */
  public static async encryptVaultWithPassword(
    vault: VaultData,
    masterPassword: string,
    existingSalt?: Uint8Array,
    argonOptions?: Argon2Options
  ): Promise<EncryptedPayload> {
    const kdfOpts = argonOptions || DEFAULT_ARGON2_PARAMS;
    const { key, salt } = await deriveKeyFromPassword(masterPassword, existingSalt, kdfOpts);
    const { ciphertext, nonce } = this.encryptVaultWithKey(vault, key);

    return {
      version: 1,
      ciphertext,
      nonce,
      salt: bytesToBase64(salt),
      kdfParams: {
        memoryCost: kdfOpts.memoryCost ?? DEFAULT_ARGON2_PARAMS.memoryCost,
        timeCost: kdfOpts.timeCost ?? DEFAULT_ARGON2_PARAMS.timeCost,
        parallelism: kdfOpts.parallelism ?? DEFAULT_ARGON2_PARAMS.parallelism
      }
    };
  }

  /**
   * Full vault decryption using master password and payload's salt.
   */
  public static async decryptVaultWithPassword(
    payload: EncryptedPayload,
    masterPassword: string
  ): Promise<{ vault: VaultData; derivedKey: Uint8Array }> {
    if (!payload.salt) {
      throw new Error('Missing Argon2 salt in encrypted vault payload');
    }

    const saltBytes = base64ToBytes(payload.salt);
    const { key } = await deriveKeyFromPassword(masterPassword, saltBytes, payload.kdfParams);
    const vault = this.decryptVaultWithKey(payload.ciphertext, payload.nonce, key);

    return { vault, derivedKey: key };
  }

  /**
   * Create a new empty vault.
   */
  public static createEmptyVault(): VaultData {
    return {
      version: 1,
      items: [],
      exportedAt: Date.now()
    };
  }

  /**
   * Add or update an item in the vault.
   */
  public static upsertItem(vault: VaultData, item: VaultEntry): VaultData {
    const items = [...vault.items];
    const index = items.findIndex((i) => i.id === item.id);
    if (index >= 0) {
      items[index] = { ...item, updatedAt: Date.now() };
    } else {
      items.push({
        ...item,
        createdAt: item.createdAt || Date.now(),
        updatedAt: Date.now()
      });
    }
    return {
      ...vault,
      items,
      exportedAt: Date.now()
    };
  }

  /**
   * Remove an item by ID.
   */
  public static removeItem(vault: VaultData, itemId: string): VaultData {
    return {
      ...vault,
      items: vault.items.filter((i) => i.id !== itemId),
      exportedAt: Date.now()
    };
  }
}

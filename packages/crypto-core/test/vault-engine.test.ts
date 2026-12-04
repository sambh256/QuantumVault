import { test, describe } from 'node:test';
import assert from 'node:assert';
import { VaultEngine } from '../dist/vault-engine.js';
import { FAST_ARGON2_PARAMS } from '../dist/argon2.js';
import { VaultData } from '../dist/vault-types.js';

describe('VaultEngine & Storage Security', () => {
  const sampleVault: VaultData = {
    version: 1,
    exportedAt: Date.now(),
    items: [
      {
        id: 'item-1',
        title: 'Quantum Portal',
        category: 'login',
        username: 'alice@quantum.io',
        password: 'correct-horse-battery-staple-99',
        url: 'https://vault.quantum.io',
        notes: 'Personal account',
        createdAt: Date.now(),
        updatedAt: Date.now()
      }
    ]
  };

  test('encrypts and decrypts vault using master password and Argon2id', async () => {
    const password = 'my-super-secure-master-password!';

    const encrypted = await VaultEngine.encryptVaultWithPassword(
      sampleVault,
      password,
      undefined,
      FAST_ARGON2_PARAMS
    );

    assert.ok(encrypted.ciphertext, 'Ciphertext must be present');
    assert.ok(encrypted.nonce, 'Nonce must be present');
    assert.ok(encrypted.salt, 'Salt must be present');

    const { vault: decryptedVault } = await VaultEngine.decryptVaultWithPassword(
      encrypted,
      password
    );

    assert.strictEqual(decryptedVault.items.length, 1);
    assert.strictEqual(decryptedVault.items[0].username, 'alice@quantum.io');
    assert.strictEqual(decryptedVault.items[0].password, 'correct-horse-battery-staple-99');
  });

  test('fails decryption when wrong master password is supplied', async () => {
    const password = 'correct-password';
    const wrongPassword = 'wrong-password';

    const encrypted = await VaultEngine.encryptVaultWithPassword(
      sampleVault,
      password,
      undefined,
      FAST_ARGON2_PARAMS
    );

    await assert.rejects(
      async () => {
        await VaultEngine.decryptVaultWithPassword(encrypted, wrongPassword);
      },
      /ghash tag|tag|mac/i,
      'AES-GCM authentication tag must reject incorrect key'
    );
  });

  test('upsertItem and removeItem operate correctly on in-memory vault', () => {
    let vault = VaultEngine.createEmptyVault();
    assert.strictEqual(vault.items.length, 0);

    vault = VaultEngine.upsertItem(vault, {
      id: 'item-1',
      title: 'GitHub',
      category: 'login',
      username: 'gituser',
      createdAt: Date.now(),
      updatedAt: Date.now()
    });
    assert.strictEqual(vault.items.length, 1);

    vault = VaultEngine.removeItem(vault, 'item-1');
    assert.strictEqual(vault.items.length, 0);
  });
});

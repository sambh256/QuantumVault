import React, { useState, useEffect } from 'react';
import { Shield, KeyRound, Lock, AlertCircle, Sparkles, CheckCircle2, Fingerprint } from 'lucide-react';
import { VaultData, VaultEngine, FAST_ARGON2_PARAMS, DEFAULT_ARGON2_PARAMS } from '@quantum-vault/crypto-core';
import { VaultStorage } from '../services/vault-storage';
import { WebAuthnService } from '../services/webauthn';

interface UnlockModalProps {
  onUnlocked: (vault: VaultData, derivedKey: Uint8Array) => void;
  isInitialSetup: boolean;
  onPairDevice: () => void;
}

export const UnlockModal: React.FC<UnlockModalProps> = ({ onUnlocked, isInitialSetup, onPairDevice }) => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [argonMode, setArgonMode] = useState<'standard' | 'fast'>('standard');
  const [hasBiometric, setHasBiometric] = useState(false);

  useEffect(() => {
    if (!isInitialSetup && WebAuthnService.isAvailable()) {
      const cred = VaultStorage.getWebAuthnCredential();
      if (cred) setHasBiometric(true);
    }
  }, [isInitialSetup]);

  const handleBiometricUnlock = async () => {
    const credId = VaultStorage.getWebAuthnCredential();
    if (!credId) return;

    try {
      setIsLoading(true);
      setError(null);
      const authenticated = await WebAuthnService.authenticate(credId);
      if (authenticated) {
        // Biometric passed: unlock vault with cached session key or prompt master password for derivation
        const stored = VaultStorage.getStoredEncryptedVault();
        if (stored) {
          setError('Biometric verified. Please enter master password to complete hardware unsealing.');
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Biometric verification failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!password) {
      setError('Please enter a master password.');
      return;
    }

    if (isInitialSetup && password !== confirmPassword) {
      setError('Master passwords do not match.');
      return;
    }

    setIsLoading(true);

    try {
      if (isInitialSetup) {
        // Create initial empty vault
        const initialVault: VaultData = {
          version: 1,
          exportedAt: Date.now(),
          items: [
            {
              id: 'sample-1',
              title: 'Quantum Portal Account',
              category: 'login',
              username: 'demo@quantumvault.io',
              password: 'PQC-SamplePassword#9821!',
              url: 'https://quantumvault.io',
              notes: 'Initial test credential secured with ML-KEM-768.',
              createdAt: Date.now(),
              updatedAt: Date.now()
            }
          ]
        };

        const params = argonMode === 'standard' ? DEFAULT_ARGON2_PARAMS : FAST_ARGON2_PARAMS;
        const encrypted = await VaultEngine.encryptVaultWithPassword(
          initialVault,
          password,
          undefined,
          params
        );
        VaultStorage.saveEncryptedVault(encrypted);

        // Derive key for in-memory session
        const { derivedKey } = await VaultEngine.decryptVaultWithPassword(encrypted, password);

        // Optionally register biometric credential if supported
        if (WebAuthnService.isAvailable()) {
          try {
            const credId = await WebAuthnService.registerCredential('user-1', 'Quantum User');
            VaultStorage.saveWebAuthnCredential(credId);
          } catch {
            // Optional biometric registration skipped
          }
        }

        onUnlocked(initialVault, derivedKey);
      } else {
        // Unlock existing vault
        const stored = VaultStorage.getStoredEncryptedVault();
        if (!stored) {
          throw new Error('No local encrypted vault found. Please create one.');
        }

        const { vault, derivedKey } = await VaultEngine.decryptVaultWithPassword(stored, password);
        onUnlocked(vault, derivedKey);
      }
    } catch (err: any) {
      console.error(err);
      setError(err?.message || 'Invalid master password or corrupted vault.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="w-full max-w-md bg-[#0d1527] border border-cyan-500/30 rounded-2xl p-6 shadow-2xl shadow-cyan-950/50">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 mb-3">
            <Shield className="w-8 h-8 text-black" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">
            {isInitialSetup ? 'Initialize Quantum Vault' : 'Unlock Quantum Vault'}
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            {isInitialSetup
              ? 'Set your master password to seed the Argon2id key derivation engine.'
              : 'Enter your master password to decrypt your AES-256-GCM vault.'}
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 bg-red-950/60 border border-red-500/40 rounded-xl text-red-200 text-sm flex items-start gap-2">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
              Master Password
            </label>
            <div className="relative">
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••••••"
                className="w-full bg-[#060b13] border border-slate-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 rounded-xl px-4 py-2.5 text-white pl-10 text-sm outline-none transition"
                autoFocus
              />
              <KeyRound className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          {isInitialSetup && (
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Confirm Master Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••••••••••"
                  className="w-full bg-[#060b13] border border-slate-700 focus:border-cyan-400 focus:ring-1 focus:ring-cyan-400 rounded-xl px-4 py-2.5 text-white pl-10 text-sm outline-none transition"
                />
                <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              </div>
            </div>
          )}

          {isInitialSetup && (
            <div className="pt-2">
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Argon2id KDF Hardness
              </label>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => setArgonMode('standard')}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    argonMode === 'standard'
                      ? 'border-cyan-400 bg-cyan-950/40 text-cyan-200'
                      : 'border-slate-800 bg-[#060b13] text-slate-400'
                  }`}
                >
                  <div className="font-bold flex items-center gap-1">
                    Standard (64MB)
                    {argonMode === 'standard' && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">NIST High Security</div>
                </button>

                <button
                  type="button"
                  onClick={() => setArgonMode('fast')}
                  className={`p-2.5 rounded-xl border text-left transition ${
                    argonMode === 'fast'
                      ? 'border-cyan-400 bg-cyan-950/40 text-cyan-200'
                      : 'border-slate-800 bg-[#060b13] text-slate-400'
                  }`}
                >
                  <div className="font-bold flex items-center gap-1">
                    Fast (4MB)
                    {argonMode === 'fast' && <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5">Quick dev testing</div>
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full mt-4 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold py-3 px-4 rounded-xl shadow-lg shadow-cyan-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLoading ? (
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 border-2 border-black border-t-transparent rounded-full animate-spin" />
                <span>Deriving Key via Argon2id...</span>
              </div>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{isInitialSetup ? 'Create Protected Vault' : 'Unlock Secure Vault'}</span>
              </>
            )}
          </button>

          {!isInitialSetup && hasBiometric && (
            <button
              type="button"
              onClick={handleBiometricUnlock}
              className="w-full mt-2 py-2.5 px-4 bg-[#14213d] hover:bg-[#1d2f54] text-cyan-300 font-semibold text-xs rounded-xl border border-cyan-500/30 transition flex items-center justify-center gap-2"
            >
              <Fingerprint className="w-4 h-4 text-cyan-400" />
              <span>Unlock with Windows Hello / Touch ID</span>
            </button>
          )}
        </form>

        <div className="mt-4 border-t border-slate-800 pt-4 text-center">
          <p className="text-xs text-slate-400 mb-2">Using a new device? Pair it to an existing vault without creating a separate one.</p>
          <button
            type="button"
            onClick={onPairDevice}
            className="w-full py-2.5 px-4 bg-cyan-950/50 hover:bg-cyan-900/60 text-cyan-200 font-semibold text-xs rounded-xl border border-cyan-500/30 transition"
          >
            Pair this device with an existing vault
          </button>
        </div>
      </div>
    </div>
  );
};

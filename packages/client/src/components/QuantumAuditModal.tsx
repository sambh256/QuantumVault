import React from 'react';
import { ShieldCheck, Cpu, HardDrive, Lock, Zap, CheckCircle2, X } from 'lucide-react';
import { LocalDeviceIdentity } from '../services/vault-storage';
import { ML_KEM_768_CONSTANTS, X25519_CONSTANTS } from '@quantum-vault/crypto-core';

interface QuantumAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  localIdentity: LocalDeviceIdentity;
}

export const QuantumAuditModal: React.FC<QuantumAuditModalProps> = ({
  isOpen,
  onClose,
  localIdentity
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-4">
      <div className="w-full max-w-2xl bg-[#0d1527] border border-cyan-500/30 rounded-2xl p-6 shadow-2xl shadow-cyan-950/50 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shadow-lg shadow-cyan-500/20">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              Cryptographic Engine Audit
              <span className="text-xs bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-semibold">
                Post-Quantum Verified
              </span>
            </h3>
            <p className="text-xs text-slate-400">
              Active parameters, key sizes, and NIST FIPS 203 standard specifications
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          {/* Post-Quantum KEM */}
          <div className="p-4 bg-[#060b13] border border-slate-800 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-cyan-400 font-bold text-xs uppercase tracking-wider">
              <Zap className="w-4 h-4" />
              <span>Post-Quantum KEM</span>
            </div>
            <div className="text-white text-sm font-semibold">ML-KEM-768 (Kyber-768)</div>
            <div className="text-xs text-slate-400 space-y-1 font-mono">
              <div>Standard: NIST FIPS 203</div>
              <div>Public Key: {ML_KEM_768_CONSTANTS.PUBLIC_KEY_SIZE} Bytes</div>
              <div>Ciphertext: {ML_KEM_768_CONSTANTS.CIPHERTEXT_SIZE} Bytes</div>
              <div>Shared Secret: {ML_KEM_768_CONSTANTS.SHARED_SECRET_SIZE} Bytes</div>
              <div>Security Category: NIST Level 3 (AES-192 equivalent)</div>
            </div>
          </div>

          {/* Classical ECDH Layer */}
          <div className="p-4 bg-[#060b13] border border-slate-800 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-blue-400 font-bold text-xs uppercase tracking-wider">
              <Cpu className="w-4 h-4" />
              <span>Classical KEM Layer</span>
            </div>
            <div className="text-white text-sm font-semibold">X25519 (ECDH)</div>
            <div className="text-xs text-slate-400 space-y-1 font-mono">
              <div>Standard: RFC 7748</div>
              <div>Public Key: {X25519_CONSTANTS.PUBLIC_KEY_SIZE} Bytes</div>
              <div>Shared Secret: {X25519_CONSTANTS.SHARED_SECRET_SIZE} Bytes</div>
              <div>Role: Defense-in-depth hybrid combiner</div>
            </div>
          </div>

          {/* Local Symmetric Storage */}
          <div className="p-4 bg-[#060b13] border border-slate-800 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
              <Lock className="w-4 h-4" />
              <span>Symmetric AEAD Cipher</span>
            </div>
            <div className="text-white text-sm font-semibold">AES-256-GCM</div>
            <div className="text-xs text-slate-400 space-y-1 font-mono">
              <div>Key Size: 256 bits (32 Bytes)</div>
              <div>Nonce: 96 bits (12 Bytes) cryptographically random</div>
              <div>Tag: 128-bit GHASH authentication tag</div>
              <div>PQ Resistance: Grover-resistant (128-bit effective PQ security)</div>
            </div>
          </div>

          {/* Password KDF */}
          <div className="p-4 bg-[#060b13] border border-slate-800 rounded-xl space-y-2">
            <div className="flex items-center gap-2 text-purple-400 font-bold text-xs uppercase tracking-wider">
              <HardDrive className="w-4 h-4" />
              <span>Key Derivation Function</span>
            </div>
            <div className="text-white text-sm font-semibold">Argon2id (RFC 9106)</div>
            <div className="text-xs text-slate-400 space-y-1 font-mono">
              <div>Memory: 64 MB (65,536 KiB)</div>
              <div>Iterations: 3 passes</div>
              <div>Parallelism: 4 threads</div>
              <div>Resistance: ASIC & GPU dictionary hardness</div>
            </div>
          </div>
        </div>

        {/* Local Device Identity Fingerprint */}
        <div className="p-4 bg-[#060b13] border border-slate-800 rounded-xl space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Local Device Cryptographic Identity
          </div>
          <div className="text-xs font-mono space-y-1 text-slate-300">
            <div>Device ID: <span className="text-cyan-300">{localIdentity.deviceId}</span></div>
            <div>Device Name: <span className="text-white">{localIdentity.deviceName}</span></div>
            <div className="truncate">
              ML-KEM PK Fingerprint: <span className="text-cyan-400">{localIdentity.mlKemKeyPair.publicKey.slice(0, 16).join('')}...</span>
            </div>
            <div className="truncate">
              X25519 PK Fingerprint: <span className="text-blue-400">{localIdentity.x25519KeyPair.publicKey.slice(0, 16).join('')}...</span>
            </div>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-xl transition"
          >
            Close Audit
          </button>
        </div>
      </div>
    </div>
  );
};

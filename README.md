# 🔐 QuantumVaultSync: Kyber-Based Post-Quantum Password Manager

> **Quantum-Resistant Multi-Device Synchronization & Zero-Knowledge Vault**  
> Implementing **NIST FIPS 203 ML-KEM-768**, **NIST FIPS 204 ML-DSA-65**, **X25519 Hybrid Key Exchange**, **PQ Double Ratchet**, **CRDT Vector Clocks**, **Argon2id KDF**, **AES-256-GCM AEAD**, and **WebAuthn Biometrics**.

---

## 📌 Problem & Threat Model: "Harvest Now, Decrypt Later" (HNDL)

Commercial password managers encrypt data-at-rest using symmetric ciphers (such as AES-256), which are inherently resilient against quantum attacks via Grover's algorithm (effective 128-bit quantum security). 

However, **device pairing**, **cloud synchronization**, and **item sharing** still rely on classical asymmetric cryptosystems (RSA or ECDH/Curve25519). Adversaries currently record encrypted traffic over the wire to decrypt it when a Cryptanalytically Relevant Quantum Computer (CRQC) running Shor's algorithm becomes operational.

**QuantumVaultSync** closes this application-level gap by replacing classical key exchanges with **NIST FIPS 203 ML-KEM-768**, **NIST FIPS 204 ML-DSA-65**, a **dual-layer Hybrid (ML-KEM-768 + X25519)** scheme, visual QR out-of-band device pairing, and memory-safe forward-secret synchronization.

---

## 🛡️ Comprehensive Feature Architecture

```mermaid
flowchart TD
    subgraph DataAtRest["1. Data at Rest (Local Vault)"]
        PW["Master Password"] --> Argon["Argon2id KDF (m=64MB, t=3, p=4)"]
        Argon --> AES["AES-256-GCM (12-byte Nonce + 128-bit Tag)"]
        AES --> LocalBlob["Encrypted Vault Store"]
        Bio["WebAuthn (Windows Hello / TouchID)"] -.-> LocalBlob
    end

    subgraph PairingTransit["2. Key Encapsulation & Device Pairing"]
        MLKEM["NIST FIPS 203 ML-KEM-768"]
        X25519["Classical X25519 ECDH"]
        MLKEM & X25519 --> HKDF["HKDF-SHA256 Combiner"]
        HKDF --> QRCodec["Visual QR Codec (qvs://pair?d=...)"]
        Camera["Interactive Camera Scanner"] --> QRCodec
    end

    subgraph Authentication["3. Post-Quantum Identity & Forward Secrecy"]
        MLDSA["NIST FIPS 204 ML-DSA-65 (Dilithium)"] --> SignItems["Signed Public Key Bundles & E2EE Shares"]
        Ratchet["PQ Symmetric KDF Ratchet"] --> FwdSec["Forward Secrecy & Break-in Recovery"]
    end

    subgraph SyncEngine["4. Zero-Knowledge Relay & Multi-Device CRDT"]
        CRDT["LWW-Element-Set CRDT Engine"] --> MergedItems["Conflict-Free Concurrent Edits"]
        WS["Real-Time WebSockets Relay (/ws/sync)"] --> PushNotice["Instant Multi-Device Sync"]
    end

    subgraph SecurityDefense["5. Client Memory Sanitization"]
        Wipe["secureZero Buffer Scrubbing"] --> CleanRAM["Zero Heap Residue on Vault Lock"]
        Clip["Clipboard Auto-Wipe Timer (30s)"] --> SafeClip["OS Clipboard Auto-Cleared"]
    end
```

---

## 🔬 Cryptographic Specification

| Primitive | Standard / RFC | Parameter Set | Role & Justification |
| :--- | :--- | :--- | :--- |
| **Password KDF** | RFC 9106 | Argon2id ($m=64\text{MB}, t=3, p=4$) | Memory-hard defense against ASIC & GPU cracking clusters |
| **Symmetric AEAD** | NIST SP 800-38D | AES-256-GCM (96-bit Nonce, 128-bit Tag) | Grover-resistant authenticated symmetric encryption |
| **Post-Quantum KEM** | NIST FIPS 203 | ML-KEM-768 (Kyber-768) | Lattice-based Module-LWE quantum-resistant key encapsulation |
| **Classical KEM** | RFC 7748 | X25519 (Curve25519) | Defense-in-depth classical fallback |
| **Hybrid Combiner** | RFC 5869 | HKDF-SHA256 ($ss_{\text{kem}} \parallel ss_{\text{x25519}}$) | $\text{Security} \ge \max(\text{ML-KEM}, \text{X25519})$ |
| **Post-Quantum DSA** | NIST FIPS 204 | ML-DSA-65 (Dilithium-65) | Digital signatures for device attestation & item sharing |
| **Forward Secrecy** | KDF Chain | Ratchet-Step HKDF-SHA256 | Forward secrecy & break-in recovery per message |
| **Multi-Device Sync** | LWW-Element-Set | Lamport Clocks + Vector Clocks | Deterministic merge of offline concurrent updates |
| **Memory Security** | Multi-pass overwrite | `secureZero` ($0\text{xFF} \to 0\text{x00}$) | Prevents cold-boot and memory forensic extraction |

---

## 📊 Benchmark & Evaluation Results

Evaluated directly via `npm run benchmarks`:

### 1. Key Encapsulation Mechanisms (KEM)
| Algorithm | Security Category | Public Key | Ciphertext | KeyGen (ms) | Encaps (ms) | Decaps (ms) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **RSA-2048 (OAEP)** | Classical *(Vulnerable to CRQC)* | 451 B | 256 B | 198.68 ms | 0.20 ms | 1.70 ms |
| **X25519 (ECDH)** | Classical *(Vulnerable to CRQC)* | 32 B | 32 B | 2.08 ms | 2.02 ms | 2.17 ms |
| **ML-KEM-768 (Kyber)** | **Post-Quantum (NIST FIPS 203)** | **1,184 B** | **1,088 B** | **0.70 ms** | **0.78 ms** | **0.94 ms** |
| **Hybrid (ML-KEM + X25519)** | **Hybrid Defense-in-Depth** | **1,216 B** | **1,120 B** | **2.78 ms** | **5.33 ms** | **2.95 ms** |

### 2. Digital Signatures (DSA)
| Algorithm | Security Category | Public Key | Signature | KeyGen (ms) | Sign (ms) | Verify (ms) |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **RSA-2048 (PSS-SHA256)** | Classical *(Vulnerable to CRQC)* | 451 B | 256 B | 198.68 ms | 1.50 ms | 0.19 ms |
| **ML-DSA-65 (Dilithium)** | **Post-Quantum (NIST FIPS 204)** | **1,952 B** | **3,309 B** | **2.47 ms** | **9.07 ms** | **2.72 ms** |

---

## 📂 Monorepo Architecture

```
major project/
├── packages/
│   ├── crypto-core/             # Audited cryptographic core library
│   │   ├── src/
│   │   │   ├── argon2.ts        # Argon2id password key derivation (64MB, t=3, p=4)
│   │   │   ├── aes-gcm.ts       # AES-256-GCM AEAD encryption / decryption
│   │   │   ├── ml-kem.ts        # NIST FIPS 203 ML-KEM-768 (Kyber-768) KEM
│   │   │   ├── ml-dsa.ts        # NIST FIPS 204 ML-DSA-65 (Dilithium-65) Signatures
│   │   │   ├── x25519.ts        # Classical RFC 7748 X25519 ECDH
│   │   │   ├── hybrid-kem.ts    # Dual-layer ML-KEM-768 + X25519 via HKDF-SHA256
│   │   │   ├── pq-ratchet.ts    # Forward-secret KDF ratchet for sync sessions
│   │   │   ├── crdt.ts          # LWW-Element-Set CRDT engine for multi-device sync
│   │   │   ├── secure-memory.ts # Memory scrubbing routines (secureZero, SecureBytes)
│   │   │   ├── qr-codec.ts      # Visual QR binary packer (qvs://pair?d=...)
│   │   │   ├── vault-engine.ts  # In-memory & serialized vault CRUD
│   │   │   └── vault-types.ts   # Core TypeScript models
│   │   └── test/                # Unit test suites (29/29 tests passing across 8 suites)
│   │
│   ├── sync-server/             # Zero-knowledge sync relay (Fastify)
│   │   ├── src/server.ts        # Blind relay: WebSockets, QR pairing, CRDT deltas, E2EE sync
│   │   └── src/storage.ts       # In-memory / persistent sync adapter
│   │
│   ├── client/                  # React + Vite + Tailwind CSS Web Client
│   │   ├── src/components/
│   │   │   ├── BenchmarkDashboard.tsx  # Interactive live browser benchmark graphs
│   │   │   ├── PairingModal.tsx        # Camera QR scanner & visual code display
│   │   │   ├── UnlockModal.tsx         # Master password & WebAuthn biometrics
│   │   │   ├── QuantumAuditModal.tsx   # FIPS 203/204 cryptographic inspector
│   │   │   └── ItemModal.tsx           # Credential CRUD & entropy generator
│   │   ├── src/services/
│   │   │   ├── webauthn.ts             # Windows Hello / Touch ID / Face ID integration
│   │   │   ├── vault-storage.ts        # Local encrypted persistence & identity keys
│   │   │   └── api.ts                  # Relay client & pairing session manager
│   │   └── src/App.tsx                 # Main cyber dashboard with clipboard auto-wipe
│   │
│   └── benchmarks/              # Performance benchmarking suite
│       └── src/benchmark.ts     # RSA vs X25519 vs ML-KEM vs ML-DSA vs Hybrid
│
├── package.json                 # Monorepo root workspaces
├── tsconfig.base.json           # Shared TypeScript configuration
└── README.md                    # Project documentation & thesis tracking
```

---

## 🚀 Quickstart Guide

### 1. Run Complete Test Suite (29/29 Passing)
```powershell
npm test
```

### 2. Run Cryptographic Benchmarks
```powershell
npm run benchmarks
```

### 3. Start Zero-Knowledge Sync Server (WebSockets + REST)
```powershell
npm run server
# Listening on http://localhost:8080 (Fastify ZK relay with WebSocket at /ws/sync)
```

### 4. Start the Web Client Application
```powershell
npm run client
# Vite development server runs on http://localhost:3000
```

---

## 📜 Coding Practices Followed

1. **Strict Type Safety**: All packages enforce TypeScript strict mode (`noImplicitAny`, `strictNullChecks`, `NodeNext` resolution).
2. **Zero-Dependency Cryptographic Core**: Primitives rely strictly on audited, pure TypeScript NIST implementations (`@noble/post-quantum`, `@noble/ciphers`, `@noble/curves`, `@noble/hashes`).
3. **Defense-in-Depth**: Hybrid KEM guarantees safety against both classical and quantum attacks.
4. **Zero-Knowledge Design**: The relay server never possesses master passwords, raw keys, or plaintext vault entries.
5. **Memory Forensics Resistance**: Explicit memory zeroing (`secureZero`) removes sensitive key material from RAM immediately after cryptographic operations.
6. **Commutative Convergence**: CRDT engines guarantee deterministic convergence across multiple devices editing simultaneously.

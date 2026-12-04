/**
 * QuantumVaultSync - High-Resolution Vector Diagram Generator
 * Generates 8 publication-grade, crisp vector SVG diagrams for major project presentations
 * and academic reports.
 */

import fs from 'fs';
import path from 'path';

const OUT_DIR = path.resolve(process.cwd(), 'figures');
if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

// -----------------------------------------------------------------------------
// FIGURE 1: HNDL Threat Model vs. QuantumVaultSync Fortress
// -----------------------------------------------------------------------------
const fig1Svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 520" width="100%" height="100%">
  <defs>
    <style>
      .title { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-size: 20px; font-weight: 700; fill: #0f172a; }
      .subtitle { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-size: 13px; fill: #64748b; }
      .node-title { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-size: 14px; font-weight: 700; }
      .node-desc { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-size: 12px; }
      .badge-text { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-size: 11px; font-weight: 700; fill: #ffffff; letter-spacing: 0.5px; }
      .edge-label { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; font-size: 11px; font-weight: 600; }
    </style>
    <filter id="shadow" x="-5%" y="-5%" width="110%" height="115%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="4" stdDeviation="6" flood-color="#0f172a" flood-opacity="0.08"/>
    </filter>
    <marker id="arrow-red" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#e11d48"/>
    </marker>
    <marker id="arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981"/>
    </marker>
    <marker id="arrow-slate" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#475569"/>
    </marker>
  </defs>

  <!-- Canvas Background -->
  <rect width="1000" height="520" fill="#f8fafc" rx="12"/>
  <rect x="2" y="2" width="996" height="516" fill="none" stroke="#e2e8f0" stroke-width="2" rx="10"/>

  <!-- Title Header -->
  <text x="40" y="42" class="title">Figure 1: The "Harvest Now, Decrypt Later" (HNDL) Threat Vector</text>
  <text x="40" y="62" class="subtitle">Vulnerability of Classical Asymmetric Infrastructure vs. Lattice-Based Post-Quantum Immunity</text>

  <!-- ================= TOP: CLASSICAL TRACK ================= -->
  <rect x="40" y="85" width="280" height="24" fill="#e11d48" rx="4"/>
  <text x="50" y="101" class="badge-text">CRITICAL VULNERABILITY: CLASSICAL KEY EXCHANGE</text>

  <!-- Device A (Classical) -->
  <g transform="translate(40, 120)">
    <rect width="260" height="80" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="20" y="34" class="node-title" fill="#1e293b">Device A (Primary Vault)</text>
    <text x="20" y="54" class="node-desc" fill="#64748b">RSA-2048 / ECDH P-256</text>
    <text x="20" y="68" class="node-desc" fill="#94a3b8">Session Key: K = g^(ab) mod p</text>
  </g>

  <!-- Wiretap (Classical) -->
  <g transform="translate(370, 120)">
    <rect width="260" height="80" rx="8" fill="#fff1f2" stroke="#fda4af" stroke-width="2" filter="url(#shadow)"/>
    <text x="20" y="34" class="node-title" fill="#be123c">Adversary Interception Tap</text>
    <text x="20" y="54" class="node-desc" fill="#e11d48">Stores Encrypted Traffic Blobs</text>
    <text x="20" y="68" class="node-desc" fill="#9f1239">Metadata &amp; Ephemeral Ciphertexts</text>
  </g>

  <!-- Device B (Classical) -->
  <g transform="translate(700, 120)">
    <rect width="260" height="80" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="20" y="34" class="node-title" fill="#1e293b">Device B (Replica Vault)</text>
    <text x="20" y="54" class="node-desc" fill="#64748b">Receives Sync Payload</text>
    <text x="20" y="68" class="node-desc" fill="#94a3b8">Unaware of Persistent Harvest</text>
  </g>

  <!-- Arrows Top -->
  <path d="M 300 160 L 370 160" stroke="#475569" stroke-width="2" marker-end="url(#arrow-slate)"/>
  <text x="312" y="152" class="edge-label" fill="#475569">Public Sync</text>
  <path d="M 630 160 L 700 160" stroke="#475569" stroke-width="2" marker-end="url(#arrow-slate)"/>

  <!-- CRQC Node (Classical Attack) -->
  <g transform="translate(370, 235)">
    <rect width="260" height="55" rx="8" fill="#ffe4e6" stroke="#e11d48" stroke-width="2" filter="url(#shadow)"/>
    <text x="20" y="26" class="node-title" fill="#9f1239">Cryptanalytically Relevant QC</text>
    <text x="20" y="44" class="node-desc" fill="#be123c">Shor's Algorithm: O((log N)³) complexity</text>
  </g>

  <!-- Compromised Result -->
  <g transform="translate(700, 235)">
    <rect width="260" height="55" rx="8" fill="#ffe4e6" stroke="#e11d48" stroke-width="2" stroke-dasharray="4,4" filter="url(#shadow)"/>
    <text x="20" y="26" class="node-title" fill="#e11d48">VAULT EXPOSED RETROACTIVELY</text>
    <text x="20" y="44" class="node-desc" fill="#be123c">Master secrets &amp; 100% credentials breached</text>
  </g>

  <path d="M 500 200 L 500 235" stroke="#e11d48" stroke-width="2" stroke-dasharray="4,4" marker-end="url(#arrow-red)"/>
  <path d="M 630 262 L 700 262" stroke="#e11d48" stroke-width="2" marker-end="url(#arrow-red)"/>

  <!-- Horizontal Divider -->
  <line x1="40" y1="315" x2="960" y2="315" stroke="#cbd5e1" stroke-width="1.5" stroke-dasharray="6,6"/>

  <!-- ================= BOTTOM: QUANTUMVAULTSYNC TRACK ================= -->
  <rect x="40" y="335" width="295" height="24" fill="#059669" rx="4"/>
  <text x="50" y="351" class="badge-text">POST-QUANTUM RESILIENT: QUANTUMVAULTSYNC</text>

  <!-- Device A (Post-Quantum) -->
  <g transform="translate(40, 370)">
    <rect width="260" height="80" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="20" y="34" class="node-title" fill="#1e293b">Device A (Primary Vault)</text>
    <text x="20" y="54" class="node-desc" fill="#0d9488">ML-KEM-768 + Ephemeral X25519</text>
    <text x="20" y="68" class="node-desc" fill="#64748b">Dual-Layer Hybrid Encapsulation</text>
  </g>

  <!-- Wiretap (Harvested but Intractable) -->
  <g transform="translate(370, 370)">
    <rect width="260" height="80" rx="8" fill="#f0fdf4" stroke="#86efac" stroke-width="2" filter="url(#shadow)"/>
    <text x="20" y="34" class="node-title" fill="#166534">Adversary Interception Tap</text>
    <text x="20" y="54" class="node-desc" fill="#15803d">Captures Module-LWE Ciphertexts</text>
    <text x="20" y="68" class="node-desc" fill="#166534">No hidden periodicity or trapdoor</text>
  </g>

  <!-- Device B (Post-Quantum) -->
  <g transform="translate(700, 370)">
    <rect width="260" height="80" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" filter="url(#shadow)"/>
    <text x="20" y="34" class="node-title" fill="#1e293b">Device B (Replica Vault)</text>
    <text x="20" y="54" class="node-desc" fill="#0d9488">HKDF-SHA256 Shared Secret</text>
    <text x="20" y="68" class="node-desc" fill="#64748b">Decapsulates in &lt; 1 ms</text>
  </g>

  <!-- Arrows Bottom -->
  <path d="M 300 410 L 370 410" stroke="#059669" stroke-width="2" marker-end="url(#arrow-green)"/>
  <text x="312" y="402" class="edge-label" fill="#059669">Hybrid Sync</text>
  <path d="M 630 410 L 700 410" stroke="#059669" stroke-width="2" marker-end="url(#arrow-green)"/>

  <!-- CRQC Node (Fails against Lattice) -->
  <g transform="translate(370, 465)">
    <rect width="260" height="40" rx="6" fill="#ecfdf5" stroke="#10b981" stroke-width="1.5"/>
    <text x="20" y="24" class="node-title" fill="#047857">Future CRQC (2030+)</text>
    <text x="175" y="24" class="node-desc" fill="#065f46">Lattice SVP Intractable</text>
  </g>

  <!-- Secure Result -->
  <g transform="translate(700, 465)">
    <rect width="260" height="40" rx="6" fill="#ecfdf5" stroke="#10b981" stroke-width="2"/>
    <text x="20" y="25" class="node-title" fill="#047857">VAULT REMAINS SECURE (≥ 2¹⁷⁸ bits)</text>
  </g>

  <path d="M 500 450 L 500 465" stroke="#10b981" stroke-width="2" marker-end="url(#arrow-green)"/>
  <path d="M 630 485 L 700 485" stroke="#10b981" stroke-width="2" marker-end="url(#arrow-green)"/>
</svg>`;

// -----------------------------------------------------------------------------
// FIGURE 2: Modular Monorepo Architecture
// -----------------------------------------------------------------------------
const fig2Svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 580" width="100%" height="100%">
  <defs>
    <style>
      .hdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 20px; font-weight: 700; fill: #0f172a; }
      .pkg-hdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 15px; font-weight: 700; }
      .pkg-sub { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11px; fill: #64748b; }
      .mod-title { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 13px; font-weight: 700; fill: #1e293b; }
      .mod-spec { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11px; fill: #0284c7; }
    </style>
    <filter id="card-shadow" x="-3%" y="-4%" width="106%" height="110%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.06"/>
    </filter>
  </defs>

  <rect width="1000" height="580" fill="#f8fafc" rx="12"/>
  <rect x="2" y="2" width="996" height="576" fill="none" stroke="#e2e8f0" stroke-width="2" rx="10"/>

  <text x="40" y="42" class="hdr">Figure 2: QuantumVaultSync Modular Monorepo Architecture</text>
  <text x="40" y="64" class="pkg-sub" font-size="13px">Strict Decoupling Between Mathematical Primitives, Zero-Knowledge Networking, and UI Layers</text>

  <!-- PACKAGE 1: CLIENT -->
  <g transform="translate(40, 85)">
    <rect width="920" height="115" rx="10" fill="#f0f9ff" stroke="#38bdf8" stroke-width="1.8" filter="url(#card-shadow)"/>
    <text x="24" y="28" class="pkg-hdr" fill="#0369a1">Client Application Layer (@quantum-vault/client)</text>
    <text x="24" y="44" class="pkg-sub">React 18 + Vite + Tailwind CSS + Lucide Icons + Web Crypto API</text>

    <!-- Submodules -->
    <g transform="translate(20, 56)">
      <rect width="200" height="46" rx="6" fill="#ffffff" stroke="#bae6fd" stroke-width="1.2"/>
      <text x="14" y="20" class="mod-title">Vault Explorer</text>
      <text x="14" y="36" class="mod-spec">In-Memory RAM Only</text>
    </g>
    <g transform="translate(240, 56)">
      <rect width="200" height="46" rx="6" fill="#ffffff" stroke="#bae6fd" stroke-width="1.2"/>
      <text x="14" y="20" class="mod-title">Camera Scanner</text>
      <text x="14" y="36" class="mod-spec">WebRTC Optical Scan</text>
    </g>
    <g transform="translate(460, 56)">
      <rect width="200" height="46" rx="6" fill="#ffffff" stroke="#bae6fd" stroke-width="1.2"/>
      <text x="14" y="20" class="mod-title">WebAuthn Biometrics</text>
      <text x="14" y="36" class="mod-spec">Windows Hello / TouchID</text>
    </g>
    <g transform="translate(680, 56)">
      <rect width="215" height="46" rx="6" fill="#ffffff" stroke="#bae6fd" stroke-width="1.2"/>
      <text x="14" y="20" class="mod-title">Benchmark Dashboard</text>
      <text x="14" y="36" class="mod-spec">Real-Time Canvas Plots</text>
    </g>
  </g>

  <!-- CONNECTING BUS ARROW -->
  <path d="M 500 200 L 500 230" stroke="#0284c7" stroke-width="3" stroke-linecap="round"/>
  <polygon points="500,234 495,224 505,224" fill="#0284c7"/>
  <polygon points="500,198 495,208 505,208" fill="#0284c7"/>
  <text x="515" y="218" font-family="sans-serif" font-size="11px" font-weight="700" fill="#0369a1">In-Memory API</text>

  <!-- PACKAGE 2: CRYPTO-CORE -->
  <g transform="translate(40, 235)">
    <rect width="920" height="175" rx="10" fill="#fdf4ff" stroke="#c084fc" stroke-width="1.8" filter="url(#card-shadow)"/>
    <text x="24" y="28" class="pkg-hdr" fill="#7e22ce">Cryptographic Core Engine (@quantum-vault/crypto-core)</text>
    <text x="24" y="44" class="pkg-sub">NIST FIPS 203 / 204 Specifications, Constant-Time Implementations, Zero External Network Calls</text>

    <!-- Submodules Row 1 -->
    <g transform="translate(20, 56)">
      <rect width="200" height="48" rx="6" fill="#ffffff" stroke="#e9d5ff" stroke-width="1.2"/>
      <text x="14" y="20" class="mod-title">ML-KEM-768 (Kyber)</text>
      <text x="14" y="38" class="mod-spec" fill="#9333ea">FIPS 203 Lattice KEM</text>
    </g>
    <g transform="translate(240, 56)">
      <rect width="200" height="48" rx="6" fill="#ffffff" stroke="#e9d5ff" stroke-width="1.2"/>
      <text x="14" y="20" class="mod-title">ML-DSA-65 (Dilithium)</text>
      <text x="14" y="38" class="mod-spec" fill="#9333ea">FIPS 204 Digital Signatures</text>
    </g>
    <g transform="translate(460, 56)">
      <rect width="200" height="48" rx="6" fill="#ffffff" stroke="#e9d5ff" stroke-width="1.2"/>
      <text x="14" y="20" class="mod-title">Hybrid KEM Engine</text>
      <text x="14" y="38" class="mod-spec" fill="#9333ea">ML-KEM + X25519</text>
    </g>
    <g transform="translate(680, 56)">
      <rect width="215" height="48" rx="6" fill="#ffffff" stroke="#e9d5ff" stroke-width="1.2"/>
      <text x="14" y="20" class="mod-title">Argon2id + AES-GCM</text>
      <text x="14" y="38" class="mod-spec" fill="#9333ea">Memory-Hard Master KDF</text>
    </g>

    <!-- Submodules Row 2 -->
    <g transform="translate(20, 114)">
      <rect width="200" height="48" rx="6" fill="#ffffff" stroke="#e9d5ff" stroke-width="1.2"/>
      <text x="14" y="20" class="mod-title">CRDT Multi-Device</text>
      <text x="14" y="38" class="mod-spec" fill="#9333ea">LWW-Element-Set Engine</text>
    </g>
    <g transform="translate(240, 114)">
      <rect width="200" height="48" rx="6" fill="#ffffff" stroke="#e9d5ff" stroke-width="1.2"/>
      <text x="14" y="20" class="mod-title">PQ KDF Ratchet</text>
      <text x="14" y="38" class="mod-spec" fill="#9333ea">Continuous Forward Secrecy</text>
    </g>
    <g transform="translate(460, 114)">
      <rect width="200" height="48" rx="6" fill="#ffffff" stroke="#e9d5ff" stroke-width="1.2"/>
      <text x="14" y="20" class="mod-title">Heap Sanitization</text>
      <text x="14" y="38" class="mod-spec" fill="#9333ea">secureZero Multi-Pass Wipe</text>
    </g>
    <g transform="translate(680, 114)">
      <rect width="215" height="48" rx="6" fill="#ffffff" stroke="#e9d5ff" stroke-width="1.2"/>
      <text x="14" y="20" class="mod-title">Optical QR Codec</text>
      <text x="14" y="38" class="mod-spec" fill="#9333ea">Chunked Visual Handshake</text>
    </g>
  </g>

  <!-- CONNECTING BUS ARROW -->
  <path d="M 500 410 L 500 435" stroke="#7e22ce" stroke-width="3" stroke-linecap="round"/>
  <polygon points="500,439 495,429 505,429" fill="#7e22ce"/>
  <polygon points="500,408 495,418 505,418" fill="#7e22ce"/>
  <text x="515" y="426" font-family="sans-serif" font-size="11px" font-weight="700" fill="#7e22ce">E2EE Cryptographic Envelopes</text>

  <!-- BOTTOM ROW: SYNC SERVER & BENCHMARKS -->
  <g transform="translate(40, 442)">
    <!-- SYNC SERVER -->
    <rect width="445" height="110" rx="10" fill="#f0fdf4" stroke="#4ade80" stroke-width="1.8" filter="url(#card-shadow)"/>
    <text x="20" y="26" class="pkg-hdr" fill="#15803d">Zero-Knowledge Sync Server (@quantum-vault/sync-server)</text>
    <text x="20" y="42" class="pkg-sub">Fastify Relay + WebSockets + REST Endpoints</text>
    <g transform="translate(18, 54)">
      <rect width="195" height="42" rx="6" fill="#ffffff" stroke="#bbf7d0" stroke-width="1.2"/>
      <text x="12" y="18" class="mod-title">Ephemeral Pairing</text>
      <text x="12" y="32" class="mod-spec" fill="#16a34a">60s TTL Handshake Store</text>
    </g>
    <g transform="translate(225, 54)">
      <rect width="200" height="42" rx="6" fill="#ffffff" stroke="#bbf7d0" stroke-width="1.2"/>
      <text x="12" y="18" class="mod-title">Encrypted Sync Relay</text>
      <text x="12" y="32" class="mod-spec" fill="#16a34a">Blind Blob Storage (Zero-Knowledge)</text>
    </g>
  </g>

  <g transform="translate(515, 442)">
    <!-- BENCHMARKS -->
    <rect width="445" height="110" rx="10" fill="#fffbeb" stroke="#fcd34d" stroke-width="1.8" filter="url(#card-shadow)"/>
    <text x="20" y="26" class="pkg-hdr" fill="#b45309">Benchmarking Harness (@quantum-vault/benchmarks)</text>
    <text x="20" y="42" class="pkg-sub">Automated Empirical Evaluation Suite (80 Iterations + Warmups)</text>
    <g transform="translate(18, 54)">
      <rect width="195" height="42" rx="6" fill="#ffffff" stroke="#fde68a" stroke-width="1.2"/>
      <text x="12" y="18" class="mod-title">KEM Comparison</text>
      <text x="12" y="32" class="mod-spec" fill="#d97706">RSA vs X25519 vs ML-KEM</text>
    </g>
    <g transform="translate(225, 54)">
      <rect width="200" height="42" rx="6" fill="#ffffff" stroke="#fde68a" stroke-width="1.2"/>
      <text x="12" y="18" class="mod-title">Signature Benchmark</text>
      <text x="12" y="32" class="mod-spec" fill="#d97706">ML-DSA-65 Sign &amp; Verify</text>
    </g>
  </g>
</svg>`;

// -----------------------------------------------------------------------------
// FIGURE 3: Five-Tier Cryptographic Layering
// -----------------------------------------------------------------------------
const fig3Svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 620" width="100%" height="100%">
  <defs>
    <style>
      .hdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 20px; font-weight: 700; fill: #0f172a; }
      .subhdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 13px; fill: #64748b; }
      .tier-label { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 14px; font-weight: 700; }
      .algo-pill { font-family: 'Consolas', 'Courier New', monospace; font-size: 13px; font-weight: 700; }
      .desc-body { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 12px; fill: #334155; }
      .guarantee { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11px; font-weight: 600; font-style: italic; }
    </style>
    <filter id="tier-shadow" x="-2%" y="-6%" width="104%" height="115%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="3" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.06"/>
    </filter>
  </defs>

  <rect width="1000" height="620" fill="#f8fafc" rx="12"/>
  <rect x="2" y="2" width="996" height="616" fill="none" stroke="#e2e8f0" stroke-width="2" rx="10"/>

  <text x="40" y="42" class="hdr">Figure 3: Five-Tier Defense-in-Depth Security Layering</text>
  <text x="40" y="64" class="subhdr">Comprehensive Cryptographic Pipeline Protecting Data At-Rest, In-Transit, and In-Memory</text>

  <!-- TIER 1 -->
  <g transform="translate(40, 85)">
    <rect width="920" height="90" rx="8" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.8" filter="url(#tier-shadow)"/>
    <text x="24" y="28" class="tier-label" fill="#1d4ed8">TIER 1: MASTER VAULT DATA-AT-REST SECURITY</text>
    <text x="660" y="28" class="algo-pill" fill="#1d4ed8">AES-256-GCM + Argon2id</text>
    <text x="24" y="52" class="desc-body">Argon2id (m=64MB, t=3, p=4) derives 256-bit vault key. Authenticated encryption with 96-bit random nonce &amp; 128-bit GHASH tag.</text>
    <text x="24" y="72" class="guarantee" fill="#2563eb">Guarantee: 128-bit quantum security against Grover's algorithm; ASIC/GPU attack resistance.</text>
  </g>

  <!-- TIER 2 -->
  <g transform="translate(40, 188)">
    <rect width="920" height="90" rx="8" fill="#f0fdfa" stroke="#14b8a6" stroke-width="1.8" filter="url(#tier-shadow)"/>
    <text x="24" y="28" class="tier-label" fill="#0f766e">TIER 2: DUAL-LAYER HYBRID KEY ENCAPSULATION (PAIRING)</text>
    <text x="640" y="28" class="algo-pill" fill="#0f766e">ML-KEM-768 + X25519</text>
    <text x="24" y="52" class="desc-body">NIST FIPS 203 Module-LWE combined with Ephemeral ECDH over Curve25519 via HKDF-SHA256 Extract-and-Expand.</text>
    <text x="24" y="72" class="guarantee" fill="#0d9488">Guarantee: Defense-in-depth: adversary must solve Module-LWE and Discrete Logarithm simultaneously.</text>
  </g>

  <!-- TIER 3 -->
  <g transform="translate(40, 291)">
    <rect width="920" height="90" rx="8" fill="#faf5ff" stroke="#a855f7" stroke-width="1.8" filter="url(#tier-shadow)"/>
    <text x="24" y="28" class="tier-label" fill="#7e22ce">TIER 3: POST-QUANTUM DEVICE IDENTITY &amp; ATTESTATION</text>
    <text x="660" y="28" class="algo-pill" fill="#7e22ce">NIST FIPS 204 ML-DSA-65</text>
    <text x="24" y="52" class="desc-body">Module-SIS lattice-based digital signatures sign device identity, pairing authorizations, and credential synchronization envelopes.</text>
    <text x="24" y="72" class="guarantee" fill="#9333ea">Guarantee: Cryptographic proof of origin; prevents MITM spoofing on untrusted relay servers.</text>
  </g>

  <!-- TIER 4 -->
  <g transform="translate(40, 394)">
    <rect width="920" height="90" rx="8" fill="#f0fdf4" stroke="#22c55e" stroke-width="1.8" filter="url(#tier-shadow)"/>
    <text x="24" y="28" class="tier-label" fill="#15803d">TIER 4: FORWARD SECRECY &amp; MULTI-DEVICE CONVERGENCE</text>
    <text x="650" y="28" class="algo-pill" fill="#15803d">PQ KDF Ratchet + CRDT</text>
    <text x="24" y="52" class="desc-body">Continuous forward secrecy via HKDF chain advancement + LWW-Element-Set CRDT for deterministic concurrent multi-device sync.</text>
    <text x="24" y="72" class="guarantee" fill="#16a34a">Guarantee: Past communications remain secret even upon device compromise; zero merge conflict data loss.</text>
  </g>

  <!-- TIER 5 -->
  <g transform="translate(40, 497)">
    <rect width="920" height="90" rx="8" fill="#fff1f2" stroke="#f43f5e" stroke-width="1.8" filter="url(#tier-shadow)"/>
    <text x="24" y="28" class="tier-label" fill="#be123c">TIER 5: HEAP SANITIZATION &amp; HARDWARE PLATFORM BINDING</text>
    <text x="640" y="28" class="algo-pill" fill="#be123c">secureZero + WebAuthn FIDO2</text>
    <text x="24" y="52" class="desc-body">Multi-pass volatile RAM zeroing (0xFF -> 0x00) upon completion; WebAuthn biometric enclave unlock; 30-second clipboard purge.</text>
    <text x="24" y="72" class="guarantee" fill="#e11d48">Guarantee: Immunity against memory cold-boot attacks, OS clipboard snoopers, and keylogger RAM scraping.</text>
  </g>
</svg>`;

// -----------------------------------------------------------------------------
// FIGURE 4: Out-of-Band Device Pairing Workflow (Sequence Diagram)
// -----------------------------------------------------------------------------
const fig4Svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 620" width="100%" height="100%">
  <defs>
    <style>
      .hdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 20px; font-weight: 700; fill: #0f172a; }
      .subhdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 13px; fill: #64748b; }
      .actor-title { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 14px; font-weight: 700; fill: #0f172a; }
      .actor-sub { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11px; fill: #64748b; }
      .msg-text { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 12px; font-weight: 600; fill: #1e293b; }
      .msg-detail { font-family: 'Consolas', monospace; font-size: 10.5px; fill: #0284c7; }
    </style>
    <marker id="arr-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7"/>
    </marker>
    <marker id="arr-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981"/>
    </marker>
  </defs>

  <rect width="1000" height="620" fill="#f8fafc" rx="12"/>
  <rect x="2" y="2" width="996" height="616" fill="none" stroke="#e2e8f0" stroke-width="2" rx="10"/>

  <text x="40" y="42" class="hdr">Figure 4: Out-of-Band Optical Device Pairing Sequence</text>
  <text x="40" y="64" class="subhdr">Zero Master-Password Exposure Across Ephemeral Zero-Knowledge Synchronization Relay</text>

  <!-- ACTOR 1: PHONE -->
  <g transform="translate(80, 85)">
    <rect width="200" height="56" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/>
    <text x="100" y="25" class="actor-title" text-anchor="middle">Device B (Phone)</text>
    <text x="100" y="42" class="actor-sub" text-anchor="middle">Unpaired Replica</text>
  </g>
  <line x1="180" y1="145" x2="180" y2="570" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>

  <!-- ACTOR 2: ZERO-KNOWLEDGE RELAY -->
  <g transform="translate(400, 85)">
    <rect width="200" height="56" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/>
    <text x="100" y="25" class="actor-title" text-anchor="middle">Sync Relay Server</text>
    <text x="100" y="42" class="actor-sub" text-anchor="middle">Fastify Zero-Knowledge</text>
  </g>
  <line x1="500" y1="145" x2="500" y2="570" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>

  <!-- ACTOR 3: LAPTOP -->
  <g transform="translate(720, 85)">
    <rect width="200" height="56" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.8"/>
    <text x="100" y="25" class="actor-title" text-anchor="middle">Device A (Laptop)</text>
    <text x="100" y="42" class="actor-sub" text-anchor="middle">Primary Unlocked Vault</text>
  </g>
  <line x1="820" y1="145" x2="820" y2="570" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>

  <!-- STEP 1: Phone Generates Keys & Session -->
  <g transform="translate(180, 175)">
    <circle cx="0" cy="0" r="5" fill="#0284c7"/>
    <path d="M 0 0 L 320 0" stroke="#0284c7" stroke-width="2" marker-end="url(#arr-blue)"/>
    <text x="160" y="-10" class="msg-text" text-anchor="middle">1. POST /api/pairing/session</text>
    <text x="160" y="16" class="msg-detail" text-anchor="middle">Registers sessionId, ML-KEM PK (1,184 B), X25519 PK (32 B)</text>
  </g>

  <!-- STEP 2: Phone Displays QR Code -->
  <g transform="translate(100, 230)">
    <rect width="160" height="40" rx="5" fill="#f0fdf4" stroke="#86efac" stroke-width="1.2"/>
    <text x="80" y="18" font-family="sans-serif" font-size="11px" font-weight="700" fill="#166534" text-anchor="middle">Phone Renders QR Code</text>
    <text x="80" y="32" font-family="sans-serif" font-size="9.5px" fill="#15803d" text-anchor="middle">qvs://pair/{sessionId}/{pks}</text>
  </g>

  <!-- STEP 3: Laptop Optical Scan -->
  <g transform="translate(180, 310)">
    <path d="M 640 0 L 0 0" stroke="#10b981" stroke-width="2.5" stroke-dasharray="6,4" marker-end="url(#arr-green)"/>
    <text x="320" y="-12" class="msg-text" fill="#047857" text-anchor="middle">3. OPTICAL AIR-GAP SCAN (Webcam Reads Phone Screen QR)</text>
    <text x="320" y="16" class="msg-detail" fill="#047857" text-anchor="middle">Immune to network MITM / Wi-Fi Packet Capture</text>
  </g>

  <!-- STEP 4: Laptop Encapsulates Shared Secret -->
  <g transform="translate(740, 345)">
    <rect width="160" height="40" rx="5" fill="#eff6ff" stroke="#93c5fd" stroke-width="1.2"/>
    <text x="80" y="18" font-family="sans-serif" font-size="11px" font-weight="700" fill="#1d4ed8" text-anchor="middle">Laptop Encapsulates</text>
    <text x="80" y="32" font-family="sans-serif" font-size="9.5px" fill="#2563eb" text-anchor="middle">Computes K_session via HKDF</text>
  </g>

  <!-- STEP 5: Laptop Sends Encrypted Envelope to Relay -->
  <g transform="translate(820, 420)">
    <path d="M 0 0 L -320 0" stroke="#0284c7" stroke-width="2" marker-end="url(#arr-blue)"/>
    <text x="-160" y="-10" class="msg-text" text-anchor="middle">5. POST /api/pairing/complete</text>
    <text x="-160" y="16" class="msg-detail" text-anchor="middle">Sends ML-KEM Ciphertext (1,088 B) + Encrypted Vault Blob</text>
  </g>

  <!-- STEP 6: Phone Polls / Receives Ciphertext -->
  <g transform="translate(180, 480)">
    <path d="M 320 0 L 0 0" stroke="#0284c7" stroke-width="2" marker-end="url(#arr-blue)"/>
    <text x="160" y="-10" class="msg-text" text-anchor="middle">6. GET /api/pairing/{sessionId}/status</text>
    <text x="160" y="16" class="msg-detail" text-anchor="middle">Phone downloads ciphertext envelope; decapsulates K_session</text>
  </g>

  <!-- STEP 7: Mutual Pairing Established -->
  <g transform="translate(180, 535)">
    <rect x="-10" y="0" width="660" height="34" rx="6" fill="#ecfdf5" stroke="#10b981" stroke-width="1.5"/>
    <text x="320" y="22" font-family="sans-serif" font-size="12px" font-weight="700" fill="#047857" text-anchor="middle">
      7. Mutual Quantum-Safe Channel Established: Devices Sync via CRDT over WebSocket
    </text>
  </g>
</svg>`;

// -----------------------------------------------------------------------------
// FIGURE 5: Dual-Layer Hybrid KEM Combiner Circuit
// -----------------------------------------------------------------------------
const fig5Svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 520" width="100%" height="100%">
  <defs>
    <style>
      .hdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 20px; font-weight: 700; fill: #0f172a; }
      .subhdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 13px; fill: #64748b; }
      .blk-title { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 13px; font-weight: 700; }
      .blk-math { font-family: 'Consolas', monospace; font-size: 11px; }
      .res-title { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 15px; font-weight: 700; fill: #15803d; }
      .res-sub { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 12px; fill: #166534; }
    </style>
    <filter id="box-shadow" x="-3%" y="-4%" width="106%" height="110%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.06"/>
    </filter>
    <marker id="arr-dark" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#334155"/>
    </marker>
    <marker id="arr-green-lg" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981"/>
    </marker>
  </defs>

  <rect width="1000" height="520" fill="#f8fafc" rx="12"/>
  <rect x="2" y="2" width="996" height="516" fill="none" stroke="#e2e8f0" stroke-width="2" rx="10"/>

  <text x="40" y="42" class="hdr">Figure 5: Dual-Layer Hybrid KEM Combiner Circuit</text>
  <text x="40" y="64" class="subhdr">Provable Defense-in-Depth Composition: Breaking Key Requires Solving Lattice-LWE and Discrete Logarithm</text>

  <!-- LEFT: ML-KEM-768 BRANCH -->
  <g transform="translate(100, 95)">
    <!-- PK Input -->
    <rect width="360" height="60" rx="8" fill="#eff6ff" stroke="#3b82f6" stroke-width="1.8" filter="url(#box-shadow)"/>
    <text x="20" y="26" class="blk-title" fill="#1d4ed8">Recipient Public Key: ML-KEM-768</text>
    <text x="20" y="46" class="blk-math" fill="#2563eb">pk_kem ∈ R_q^(k×k), Size = 1,184 Bytes</text>

    <!-- Encapsulation -->
    <path d="M 180 60 L 180 100" stroke="#334155" stroke-width="2" marker-end="url(#arr-dark)"/>
    <g transform="translate(0, 100)">
      <rect width="360" height="75" rx="8" fill="#ffffff" stroke="#93c5fd" stroke-width="1.8" filter="url(#box-shadow)"/>
      <text x="20" y="26" class="blk-title" fill="#1e293b">Module-LWE Encapsulation (FIPS 203)</text>
      <text x="20" y="46" class="blk-math" fill="#0284c7">(c_kem, ss_kem) ← ML-KEM.Encaps(pk_kem)</text>
      <text x="20" y="64" class="blk-math" fill="#64748b">c_kem: 1,088 Bytes | ss_kem: 32 Bytes</text>
    </g>
  </g>

  <!-- RIGHT: X25519 BRANCH -->
  <g transform="translate(540, 95)">
    <!-- PK Input -->
    <rect width="360" height="60" rx="8" fill="#faf5ff" stroke="#a855f7" stroke-width="1.8" filter="url(#box-shadow)"/>
    <text x="20" y="26" class="blk-title" fill="#7e22ce">Recipient Public Key: X25519</text>
    <text x="20" y="46" class="blk-math" fill="#9333ea">pk_x ∈ F_(2^255 - 19), Size = 32 Bytes</text>

    <!-- Encapsulation -->
    <path d="M 180 60 L 180 100" stroke="#334155" stroke-width="2" marker-end="url(#arr-dark)"/>
    <g transform="translate(0, 100)">
      <rect width="360" height="75" rx="8" fill="#ffffff" stroke="#d8b4fe" stroke-width="1.8" filter="url(#box-shadow)"/>
      <text x="20" y="26" class="blk-title" fill="#1e293b">Ephemeral Diffie-Hellman (RFC 7748)</text>
      <text x="20" y="46" class="blk-math" fill="#7e22ce">ss_x ← X25519(sk_eph, pk_x)</text>
      <text x="20" y="64" class="blk-math" fill="#64748b">pk_eph: 32 Bytes | ss_x: 32 Bytes</text>
    </g>
  </g>

  <!-- CENTER: HKDF COMBINER -->
  <path d="M 280 270 L 280 300 L 460 300" stroke="#334155" stroke-width="2"/>
  <path d="M 720 270 L 720 300 L 540 300" stroke="#334155" stroke-width="2"/>
  <path d="M 500 300 L 500 330" stroke="#334155" stroke-width="2" marker-end="url(#arr-dark)"/>

  <g transform="translate(250, 330)">
    <rect width="500" height="85" rx="10" fill="#f0fdfa" stroke="#14b8a6" stroke-width="2" filter="url(#box-shadow)"/>
    <text x="250" y="26" class="blk-title" fill="#0f766e" text-anchor="middle">HKDF-SHA256 Extract-and-Expand Combiner</text>
    <text x="250" y="48" class="blk-math" fill="#0d9488" text-anchor="middle">PRK = HMAC-SHA256(0^32, ss_kem || ss_x)</text>
    <text x="250" y="68" class="blk-math" fill="#0d9488" text-anchor="middle">K_session = HKDF-Expand(PRK, "QVS-Hybrid-v1", 32)</text>
  </g>

  <!-- OUTPUT: SESSION KEY -->
  <path d="M 500 415 L 500 445" stroke="#10b981" stroke-width="2.5" marker-end="url(#arr-green-lg)"/>

  <g transform="translate(200, 445)">
    <rect width="600" height="52" rx="8" fill="#ecfdf5" stroke="#10b981" stroke-width="2"/>
    <text x="300" y="24" class="res-title" text-anchor="middle">256-Bit Quantum-Safe Master Session Key (K_session)</text>
    <text x="300" y="42" class="res-sub" text-anchor="middle">Adv_Hybrid(A) ≤ min(Adv_ML-KEM(A₁), Adv_X25519(A₂))</text>
  </g>
</svg>`;

// -----------------------------------------------------------------------------
// FIGURE 6: Conflict-Free Replicated Data Types (CRDT Engine)
// -----------------------------------------------------------------------------
const fig6Svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 520" width="100%" height="100%">
  <defs>
    <style>
      .hdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 20px; font-weight: 700; fill: #0f172a; }
      .subhdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 13px; fill: #64748b; }
      .box-hdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 13px; font-weight: 700; }
      .code-line { font-family: 'Consolas', monospace; font-size: 11px; }
      .res-txt { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 13px; font-weight: 700; fill: #15803d; }
    </style>
    <filter id="crdt-shadow" x="-3%" y="-4%" width="106%" height="110%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.06"/>
    </filter>
    <marker id="arr-merge" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981"/>
    </marker>
  </defs>

  <rect width="1000" height="520" fill="#f8fafc" rx="12"/>
  <rect x="2" y="2" width="996" height="516" fill="none" stroke="#e2e8f0" stroke-width="2" rx="10"/>

  <text x="40" y="42" class="hdr">Figure 6: Conflict-Free Replicated Data Type (LWW-Element-Set) Synchronization</text>
  <text x="40" y="64" class="subhdr">Deterministic Convergence Without Central Master Lock or Merge Conflicts</text>

  <!-- DEVICE A TIMELINE -->
  <g transform="translate(60, 95)">
    <rect width="380" height="150" rx="8" fill="#ffffff" stroke="#93c5fd" stroke-width="1.8" filter="url(#crdt-shadow)"/>
    <text x="20" y="26" class="box-hdr" fill="#1d4ed8">Device A (Laptop - Offline Edits)</text>
    <line x1="20" y1="36" x2="360" y2="36" stroke="#e2e8f0" stroke-width="1"/>
    <text x="20" y="58" class="code-line" fill="#1e293b">10:00:01 AM - Insert: "AWS-Root" (L=1)</text>
    <text x="20" y="80" class="code-line" fill="#1e293b">10:00:05 AM - Update: "Github-PAT" (L=2)</text>
    <text x="20" y="102" class="code-line" fill="#64748b">Vector Clock: VA = { laptop: 2, phone: 0 }</text>
    <text x="20" y="128" font-family="sans-serif" font-size="11px" font-weight="700" fill="#0284c7">Local State: 2 Pending Deltas</text>
  </g>

  <!-- DEVICE B TIMELINE -->
  <g transform="translate(560, 95)">
    <rect width="380" height="150" rx="8" fill="#ffffff" stroke="#c084fc" stroke-width="1.8" filter="url(#crdt-shadow)"/>
    <text x="20" y="26" class="box-hdr" fill="#7e22ce">Device B (Phone - Offline Edits)</text>
    <line x1="20" y1="36" x2="360" y2="36" stroke="#e2e8f0" stroke-width="1"/>
    <text x="20" y="58" class="code-line" fill="#1e293b">10:00:03 AM - Update: "Github-PAT" (L=3)</text>
    <text x="20" y="80" class="code-line" fill="#1e293b">10:00:06 AM - Delete: "Old-Bank" (Tombstone L=4)</text>
    <text x="20" y="102" class="code-line" fill="#64748b">Vector Clock: VB = { laptop: 0, phone: 2 }</text>
    <text x="20" y="128" font-family="sans-serif" font-size="11px" font-weight="700" fill="#9333ea">Local State: 2 Pending Deltas</text>
  </g>

  <!-- SYNC MERGE ARROWS -->
  <path d="M 250 245 L 250 300 L 460 300" stroke="#10b981" stroke-width="2"/>
  <path d="M 750 245 L 750 300 L 540 300" stroke="#10b981" stroke-width="2"/>
  <path d="M 500 300 L 500 330" stroke="#10b981" stroke-width="2.5" marker-end="url(#arr-merge)"/>

  <!-- CONVERGENCE ENGINE BOX -->
  <g transform="translate(150, 330)">
    <rect width="700" height="85" rx="10" fill="#f0fdf4" stroke="#4ade80" stroke-width="2" filter="url(#crdt-shadow)"/>
    <text x="350" y="26" class="box-hdr" fill="#15803d" text-anchor="middle">LWW-Element-Set Deterministic Merge Function</text>
    <text x="350" y="48" class="code-line" fill="#166534" text-anchor="middle">Merge(S_A, S_B) = (A_add ∪ B_add) \ { x ∈ AddSet | ∃y ∈ RemoveSet: y.id = x.id ∧ y.ts ≥ x.ts }</text>
    <text x="350" y="68" class="code-line" fill="#166534" text-anchor="middle">Tie-Breaking Rule: if (ts_A == ts_B), Compare Peer Hex ID Lexicographically</text>
  </g>

  <!-- FINAL STATE -->
  <path d="M 500 415 L 500 445" stroke="#10b981" stroke-width="2.5" marker-end="url(#arr-merge)"/>

  <g transform="translate(100, 445)">
    <rect width="800" height="52" rx="8" fill="#ecfdf5" stroke="#10b981" stroke-width="2"/>
    <text x="400" y="24" class="res-txt" text-anchor="middle">Provably Identical Converged State Across Both Devices (Zero Data Loss)</text>
    <text x="400" y="42" font-family="Consolas" font-size="11px" fill="#047857" text-anchor="middle">Result: "AWS-Root" (Retained) | "Github-PAT" (Phone L=3 Wins) | "Old-Bank" (Tombstone Wins)</text>
  </g>
</svg>`;

// -----------------------------------------------------------------------------
// FIGURE 7: Post-Quantum KDF Ratchet State Machine
// -----------------------------------------------------------------------------
const fig7Svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 440" width="100%" height="100%">
  <defs>
    <style>
      .hdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 20px; font-weight: 700; fill: #0f172a; }
      .subhdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 13px; fill: #64748b; }
      .node-hdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 13px; font-weight: 700; }
      .code-sub { font-family: 'Consolas', monospace; font-size: 11px; }
      .wipe-txt { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11px; font-weight: 700; fill: #e11d48; }
    </style>
    <filter id="r-shadow" x="-3%" y="-4%" width="106%" height="110%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#0f172a" flood-opacity="0.06"/>
    </filter>
    <marker id="arr-step" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7"/>
    </marker>
    <marker id="arr-wipe" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#e11d48"/>
    </marker>
  </defs>

  <rect width="1000" height="440" fill="#f8fafc" rx="12"/>
  <rect x="2" y="2" width="996" height="436" fill="none" stroke="#e2e8f0" stroke-width="2" rx="10"/>

  <text x="40" y="42" class="hdr">Figure 7: Post-Quantum KDF Forward-Secrecy Ratchet</text>
  <text x="40" y="64" class="subhdr">One-Way Hash Ladder: Past Communications Cannot Be Decrypted Even If Present Key Is Compromised</text>

  <!-- STEP 0 -->
  <g transform="translate(60, 110)">
    <rect width="240" height="80" rx="8" fill="#ffffff" stroke="#93c5fd" stroke-width="1.8" filter="url(#r-shadow)"/>
    <text x="20" y="28" class="node-hdr" fill="#1d4ed8">Root Chain Key: CK₀</text>
    <text x="20" y="48" class="code-sub" fill="#64748b">Derived from Hybrid KEM</text>
    <text x="20" y="66" class="code-sub" fill="#0284c7">32-Byte Master Entropy</text>

    <!-- Message Key 0 -->
    <path d="M 120 80 L 120 120" stroke="#0284c7" stroke-width="2" marker-end="url(#arr-step)"/>
    <g transform="translate(0, 120)">
      <rect width="240" height="60" rx="6" fill="#f0f9ff" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="15" y="24" class="node-hdr" fill="#0369a1">Message Key MK₀</text>
      <text x="15" y="44" class="code-sub" fill="#0284c7">HKDF(CK₀, "msg-0") → AES-256</text>
    </g>

    <!-- Overwrite Note -->
    <g transform="translate(0, 205)">
      <rect width="240" height="40" rx="5" fill="#fff1f2" stroke="#fda4af" stroke-width="1.2" stroke-dasharray="3,3"/>
      <text x="120" y="25" class="wipe-txt" text-anchor="middle">secureZero(CK₀) [0xFF → 0x00]</text>
    </g>
    <path d="M 120 180 L 120 205" stroke="#e11d48" stroke-width="1.5" stroke-dasharray="3,3" marker-end="url(#arr-wipe)"/>
  </g>

  <!-- STEP 1 -->
  <path d="M 300 150 L 375 150" stroke="#0284c7" stroke-width="2.5" marker-end="url(#arr-step)"/>
  <text x="337" y="142" font-family="sans-serif" font-size="10.5px" font-weight="700" fill="#0284c7" text-anchor="middle">HKDF(CK₀)</text>

  <g transform="translate(380, 110)">
    <rect width="240" height="80" rx="8" fill="#ffffff" stroke="#93c5fd" stroke-width="1.8" filter="url(#r-shadow)"/>
    <text x="20" y="28" class="node-hdr" fill="#1d4ed8">Chain Key: CK₁</text>
    <text x="20" y="48" class="code-sub" fill="#64748b">Ratchet Step 1</text>
    <text x="20" y="66" class="code-sub" fill="#0284c7">One-Way SHA-256 Leap</text>

    <!-- Message Key 1 -->
    <path d="M 120 80 L 120 120" stroke="#0284c7" stroke-width="2" marker-end="url(#arr-step)"/>
    <g transform="translate(0, 120)">
      <rect width="240" height="60" rx="6" fill="#f0f9ff" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="15" y="24" class="node-hdr" fill="#0369a1">Message Key MK₁</text>
      <text x="15" y="44" class="code-sub" fill="#0284c7">HKDF(CK₁, "msg-1") → AES-256</text>
    </g>

    <!-- Overwrite Note -->
    <g transform="translate(0, 205)">
      <rect width="240" height="40" rx="5" fill="#fff1f2" stroke="#fda4af" stroke-width="1.2" stroke-dasharray="3,3"/>
      <text x="120" y="25" class="wipe-txt" text-anchor="middle">secureZero(CK₁) [0xFF → 0x00]</text>
    </g>
    <path d="M 120 180 L 120 205" stroke="#e11d48" stroke-width="1.5" stroke-dasharray="3,3" marker-end="url(#arr-wipe)"/>
  </g>

  <!-- STEP 2 -->
  <path d="M 620 150 L 695 150" stroke="#0284c7" stroke-width="2.5" marker-end="url(#arr-step)"/>
  <text x="657" y="142" font-family="sans-serif" font-size="10.5px" font-weight="700" fill="#0284c7" text-anchor="middle">HKDF(CK₁)</text>

  <g transform="translate(700, 110)">
    <rect width="240" height="80" rx="8" fill="#ffffff" stroke="#93c5fd" stroke-width="1.8" filter="url(#r-shadow)"/>
    <text x="20" y="28" class="node-hdr" fill="#1d4ed8">Chain Key: CK₂</text>
    <text x="20" y="48" class="code-sub" fill="#64748b">Ratchet Step 2</text>
    <text x="20" y="66" class="code-sub" fill="#0284c7">Active Vault Sync State</text>

    <!-- Message Key 2 -->
    <path d="M 120 80 L 120 120" stroke="#0284c7" stroke-width="2" marker-end="url(#arr-step)"/>
    <g transform="translate(0, 120)">
      <rect width="240" height="60" rx="6" fill="#f0f9ff" stroke="#38bdf8" stroke-width="1.5"/>
      <text x="15" y="24" class="node-hdr" fill="#0369a1">Message Key MK₂</text>
      <text x="15" y="44" class="code-sub" fill="#0284c7">HKDF(CK₂, "msg-2") → AES-256</text>
    </g>

    <g transform="translate(0, 205)">
      <rect width="240" height="40" rx="5" fill="#f0fdf4" stroke="#86efac" stroke-width="1.2"/>
      <text x="120" y="25" font-family="sans-serif" font-size="11px" font-weight="700" fill="#15803d" text-anchor="middle">Active In-RAM Key</text>
    </g>
  </g>

  <!-- SUMMARY CALLOUT -->
  <g transform="translate(60, 380)">
    <rect width="880" height="36" rx="6" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.2"/>
    <text x="440" y="23" font-family="sans-serif" font-size="12px" font-weight="600" fill="#334155" text-anchor="middle">
      Cryptographic Guarantee: An adversary capturing CK₂ cannot compute CK₁ or CK₀ due to the pre-image resistance of HMAC-SHA256.
    </text>
  </g>
</svg>`;

// -----------------------------------------------------------------------------
// FIGURE 8: Empirical Key Generation Latency Benchmark Bar Chart
// -----------------------------------------------------------------------------
const fig8Svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 500" width="100%" height="100%">
  <defs>
    <style>
      .hdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 20px; font-weight: 700; fill: #0f172a; }
      .subhdr { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 13px; fill: #64748b; }
      .axis-lbl { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 12px; font-weight: 600; fill: #475569; }
      .tick-lbl { font-family: 'Consolas', monospace; font-size: 11px; fill: #64748b; }
      .val-lbl { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 14px; font-weight: 700; }
      .bar-name { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 13px; font-weight: 700; fill: #0f172a; }
      .bar-sub { font-family: 'Segoe UI', system-ui, sans-serif; font-size: 11px; fill: #64748b; }
    </style>
    <filter id="bar-shadow" x="-5%" y="-5%" width="110%" height="115%" filterUnits="userSpaceOnUse">
      <feDropShadow dx="0" dy="2" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.1"/>
    </filter>
  </defs>

  <rect width="1000" height="500" fill="#f8fafc" rx="12"/>
  <rect x="2" y="2" width="996" height="496" fill="none" stroke="#e2e8f0" stroke-width="2" rx="10"/>

  <text x="40" y="42" class="hdr">Figure 8: Empirical Key Generation Latency Comparison (n = 80 Trials)</text>
  <text x="40" y="64" class="subhdr">Measured on Intel/AMD x86_64 Hardware: ML-KEM-768 Demonstrates a 284× Latency Reduction Over RSA-2048</text>

  <!-- Y AXIS GRID -->
  <!-- Origin at (140, 400), Max Y = 200ms at (140, 120), Height = 280px -->
  <!-- Scale: 280px / 200ms = 1.4 px/ms -->
  <line x1="140" y1="400" x2="920" y2="400" stroke="#cbd5e1" stroke-width="1.5"/>
  <line x1="140" y1="330" x2="920" y2="330" stroke="#f1f5f9" stroke-width="1" stroke-dasharray="4,4"/>
  <line x1="140" y1="260" x2="920" y2="260" stroke="#f1f5f9" stroke-width="1" stroke-dasharray="4,4"/>
  <line x1="140" y1="190" x2="920" y2="190" stroke="#f1f5f9" stroke-width="1" stroke-dasharray="4,4"/>
  <line x1="140" y1="120" x2="920" y2="120" stroke="#f1f5f9" stroke-width="1" stroke-dasharray="4,4"/>

  <!-- Y Ticks -->
  <text x="120" y="404" class="tick-lbl" text-anchor="end">0 ms</text>
  <text x="120" y="334" class="tick-lbl" text-anchor="end">50 ms</text>
  <text x="120" y="264" class="tick-lbl" text-anchor="end">100 ms</text>
  <text x="120" y="194" class="tick-lbl" text-anchor="end">150 ms</text>
  <text x="120" y="124" class="tick-lbl" text-anchor="end">200 ms</text>
  <text x="50" y="260" class="axis-lbl" transform="rotate(-90 50 260)" text-anchor="middle">Key Generation Latency (ms)</text>

  <!-- BAR 1: RSA-2048 (198.68 ms -> Height = 198.68 * 1.4 = 278.15 px -> Y = 400 - 278.15 = 121.85) -->
  <g transform="translate(180, 0)">
    <rect x="0" y="121.85" width="130" height="278.15" rx="5" fill="#f43f5e" filter="url(#bar-shadow)"/>
    <text x="65" y="108" class="val-lbl" fill="#e11d48" text-anchor="middle">198.68 ms</text>
    <text x="65" y="425" class="bar-name" text-anchor="middle">RSA-2048</text>
    <text x="65" y="442" class="bar-sub" text-anchor="middle">Classical (OAEP)</text>
    <text x="65" y="456" font-family="sans-serif" font-size="10px" font-weight="700" fill="#e11d48" text-anchor="middle">VULNERABLE (SHOR)</text>
  </g>

  <!-- BAR 2: X25519 (2.08 ms -> Height = 2.08 * 1.4 = 2.91 px -> clamped to 6px visually) -->
  <g transform="translate(370, 0)">
    <rect x="0" y="394.1" width="130" height="5.9" rx="2" fill="#3b82f6" filter="url(#bar-shadow)"/>
    <text x="65" y="380" class="val-lbl" fill="#1d4ed8" text-anchor="middle">2.08 ms</text>
    <text x="65" y="425" class="bar-name" text-anchor="middle">X25519</text>
    <text x="65" y="442" class="bar-sub" text-anchor="middle">Classical ECDH</text>
    <text x="65" y="456" font-family="sans-serif" font-size="10px" font-weight="700" fill="#e11d48" text-anchor="middle">VULNERABLE (SHOR)</text>
  </g>

  <!-- BAR 3: ML-KEM-768 (0.70 ms -> Height = 0.70 * 1.4 = 0.98 px -> clamped to 4px visually) -->
  <g transform="translate(560, 0)">
    <rect x="0" y="396" width="130" height="4" rx="2" fill="#10b981" filter="url(#bar-shadow)"/>
    <text x="65" y="380" class="val-lbl" fill="#047857" text-anchor="middle">0.70 ms</text>
    <text x="65" y="425" class="bar-name" fill="#047857" text-anchor="middle">ML-KEM-768</text>
    <text x="65" y="442" class="bar-sub" text-anchor="middle">NIST FIPS 203</text>
    <text x="65" y="456" font-family="sans-serif" font-size="10px" font-weight="700" fill="#047857" text-anchor="middle">POST-QUANTUM SAFE</text>

    <!-- Speedup Callout Badge -->
    <g transform="translate(-15, 230)">
      <rect width="160" height="42" rx="6" fill="#ecfdf5" stroke="#10b981" stroke-width="1.8"/>
      <text x="80" y="18" font-family="sans-serif" font-size="11.5px" font-weight="800" fill="#047857" text-anchor="middle">284× FASTER</text>
      <text x="80" y="33" font-family="sans-serif" font-size="9.5px" font-weight="600" fill="#065f46" text-anchor="middle">THAN RSA-2048</text>
      <!-- Downward Arrow pointer -->
      <polygon points="80,48 74,42 86,42" fill="#10b981"/>
    </g>
  </g>

  <!-- BAR 4: HYBRID KEM (ML-KEM + X25519) (2.78 ms -> clamped to 8px visually) -->
  <g transform="translate(750, 0)">
    <rect x="0" y="392" width="130" height="8" rx="2" fill="#8b5cf6" filter="url(#bar-shadow)"/>
    <text x="65" y="380" class="val-lbl" fill="#6d28d9" text-anchor="middle">2.78 ms</text>
    <text x="65" y="425" class="bar-name" fill="#6d28d9" text-anchor="middle">Hybrid KEM</text>
    <text x="65" y="442" class="bar-sub" text-anchor="middle">Dual-Layer Protection</text>
    <text x="65" y="456" font-family="sans-serif" font-size="10px" font-weight="700" fill="#6d28d9" text-anchor="middle">DUAL RESILIENCE</text>
  </g>
</svg>`;

// Write all SVG files
const figures = [
  { name: 'fig1_hndl_threat_model.svg', content: fig1Svg },
  { name: 'fig2_monorepo_architecture.svg', content: fig2Svg },
  { name: 'fig3_five_tier_security.svg', content: fig3Svg },
  { name: 'fig4_pairing_sequence.svg', content: fig4Svg },
  { name: 'fig5_hybrid_kem_circuit.svg', content: fig5Svg },
  { name: 'fig6_crdt_sync_engine.svg', content: fig6Svg },
  { name: 'fig7_pq_kdf_ratchet.svg', content: fig7Svg },
  { name: 'fig8_benchmark_chart.svg', content: fig8Svg }
];

for (const fig of figures) {
  const p = path.join(OUT_DIR, fig.name);
  fs.writeFileSync(p, fig.content, 'utf-8');
  console.log(`Generated: ${p}`);
}

// Generate interactive HTML gallery preview
const previewHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>QuantumVaultSync - High-Resolution Presentation & Report Figures</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; background: #0f172a; color: #f8fafc; padding: 40px 20px; }
    .container { max-width: 1200px; margin: 0 auto; }
    header { margin-bottom: 40px; border-bottom: 1px solid #334155; padding-bottom: 24px; }
    h1 { font-size: 28px; font-weight: 800; color: #38bdf8; margin-bottom: 8px; }
    p.lead { color: #94a3b8; font-size: 15px; }
    .badge { display: inline-block; background: #0369a1; color: #e0f2fe; padding: 4px 10px; border-radius: 9999px; font-size: 12px; font-weight: 700; margin-top: 12px; }
    .grid { display: grid; grid-template-columns: 1fr; gap: 40px; }
    .card { background: #1e293b; border-radius: 12px; border: 1px solid #334155; padding: 24px; box-shadow: 0 10px 25px -5px rgba(0,0,0,0.3); }
    .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; flex-wrap: wrap; gap: 10px; }
    .card-title { font-size: 18px; font-weight: 700; color: #f1f5f9; }
    .btn { background: #0284c7; color: white; text-decoration: none; padding: 8px 16px; border-radius: 6px; font-size: 13px; font-weight: 600; display: inline-block; transition: background 0.2s; }
    .btn:hover { background: #0369a1; }
    .fig-wrapper { background: #ffffff; border-radius: 8px; padding: 12px; overflow: hidden; box-shadow: inset 0 2px 4px rgba(0,0,0,0.05); }
    svg { display: block; width: 100%; height: auto; }
  </style>
</head>
<body>
  <div class="container">
    <header>
      <h1>QuantumVaultSync — High-Resolution Vector Figures</h1>
      <p class="lead">All figures are 100% scalable vector graphics (SVG) designed for major project presentations (PowerPoint / Google Slides) and academic LaTeX reports (Overleaf / TeX Live).</p>
      <span class="badge">Razor-Sharp Infinite Resolution • No Blurry Pixels • Publication-Grade</span>
    </header>

    <div class="grid">
      ${figures.map((fig, idx) => `
        <div class="card">
          <div class="card-header">
            <h2 class="card-title">Figure ${idx + 1}: ${fig.name.replace('.svg', '').replace(/_/g, ' ').toUpperCase()}</h2>
            <a href="./${fig.name}" download class="btn">Download SVG (Vector)</a>
          </div>
          <div class="fig-wrapper">
            ${fig.content}
          </div>
        </div>
      `).join('')}
    </div>
  </div>
</body>
</html>`;

fs.writeFileSync(path.join(OUT_DIR, 'preview_all_figures.html'), previewHtml, 'utf-8');
console.log(`Generated: ${path.join(OUT_DIR, 'preview_all_figures.html')}`);

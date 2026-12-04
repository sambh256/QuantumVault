import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  Lock,
  Key,
  Plus,
  Search,
  QrCode,
  Cloud,
  CloudOff,
  RefreshCw,
  Copy,
  Check,
  Eye,
  EyeOff,
  Trash2,
  Edit,
  ExternalLink,
  ShieldCheck,
  FileText,
  CreditCard,
  Terminal,
  UserCheck,
  BarChart3,
  Timer,
  Trash,
  Download,
  Paperclip,
  ArrowLeft
} from 'lucide-react';
import {
  VaultData,
  VaultEntry,
  VaultCategory,
  VaultEngine,
  secureZero,
  CRDTVaultState,
  createCRDTState,
  crdtDelete,
  crdtGetLiveItems,
  crdtMerge,
  crdtUpsert,
  decryptAesGcmToString,
  encryptAesGcm,
  base64ToBytes
} from '@quantum-vault/crypto-core';
import { VaultStorage, LocalDeviceIdentity } from './services/vault-storage';
import { SyncApiClient } from './services/api';
import { copyToClipboard, clearClipboard } from './services/clipboard';
import { UnlockModal } from './components/UnlockModal';
import { PairingModal } from './components/PairingModal';
import { ItemModal } from './components/ItemModal';
import { QuantumAuditModal } from './components/QuantumAuditModal';
import { BenchmarkDashboard } from './components/BenchmarkDashboard';

const MAX_VAULT_ATTACHMENT_BYTES = 256 * 1024;

export const App: React.FC = () => {
  // Vault state
  const [isLocked, setIsLocked] = useState(true);
  const [isInitialSetup, setIsInitialSetup] = useState(false);
  const [vault, setVault] = useState<VaultData | null>(null);
  const [activeVaultKey, setActiveVaultKey] = useState<Uint8Array | null>(null);

  // Local device identity
  const [localIdentity, setLocalIdentity] = useState<LocalDeviceIdentity | null>(null);

  // Sync state
  const [isServerOnline, setIsServerOnline] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedTime, setLastSyncedTime] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  // UI state
  const [mobileView, setMobileView] = useState<'list' | 'detail'>('list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<VaultCategory | 'all'>('all');
  const [selectedItem, setSelectedItem] = useState<VaultEntry | null>(null);
  const [showPasswordMap, setShowPasswordMap] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Clipboard auto-wipe state
  const [clipboardTimeLeft, setClipboardTimeLeft] = useState<number | null>(null);
  const clipboardTimerRef = useRef<any>(null);

  // Modals
  const [showPairingModal, setShowPairingModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState<VaultEntry | null>(null);
  const [showAuditModal, setShowAuditModal] = useState(false);
  const [showBenchmarkDashboard, setShowBenchmarkDashboard] = useState(false);

  // Initialize identity and check stored vault
  useEffect(() => {
    const identity = VaultStorage.getOrCreateDeviceIdentity();
    setLocalIdentity(identity);

    const storedVault = VaultStorage.getStoredEncryptedVault();
    if (!storedVault) {
      setIsInitialSetup(true);
      setIsLocked(true);
    } else {
      setIsInitialSetup(false);
      setIsLocked(true);
    }

    // Ping sync server
    SyncApiClient.checkHealth().then((online) => {
      setIsServerOnline(online);
      if (online) {
        SyncApiClient.registerDevice({
          deviceId: identity.deviceId,
          deviceName: identity.deviceName,
          mlKemPublicKey: Buffer.from(identity.mlKemKeyPair.publicKey).toString('base64'),
          x25519PublicKey: Buffer.from(identity.x25519KeyPair.publicKey).toString('base64'),
          createdAt: Date.now()
        });
      }
    });
  }, []);

  // Clipboard Auto-Wipe Timer
  useEffect(() => {
    if (clipboardTimeLeft === null) return;
    if (clipboardTimeLeft <= 0) {
      // Wipe clipboard
      clearClipboard().catch(() => {});
      setClipboardTimeLeft(null);
      return;
    }

    const timer = setTimeout(() => {
      setClipboardTimeLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => clearTimeout(timer);
  }, [clipboardTimeLeft]);

  const handleUnlocked = (unlockedVault: VaultData, derivedKey: Uint8Array) => {
    setVault(unlockedVault);
    setActiveVaultKey(derivedKey);
    setIsLocked(false);
    setIsInitialSetup(false);
    setMobileView('list');
    if (unlockedVault.items.length > 0) {
      setSelectedItem(unlockedVault.items[0]);
    }
  };

  const handleLockVault = () => {
    // Secure Memory Sanitization: zero out active key before dropping reference
    if (activeVaultKey) {
      secureZero(activeVaultKey);
    }
    setActiveVaultKey(null);
    setVault(null);
    setIsLocked(true);
    setSelectedItem(null);
    setMobileView('list');
    wipeClipboardNow();
  };

  const wipeClipboardNow = () => {
    clearClipboard().catch(() => {});
    setClipboardTimeLeft(null);
  };

  const handleSaveItem = (item: VaultEntry) => {
    if (!vault || !activeVaultKey) return;

    const updated = VaultEngine.upsertItem(vault, item);
    const attachmentBytes = updated.items.reduce(
      (total, entry) => total + (entry.attachments || []).reduce((entryTotal, attachment) => entryTotal + attachment.size, 0),
      0
    );
    if (attachmentBytes > MAX_VAULT_ATTACHMENT_BYTES) {
      window.alert('Attachments are limited to 256 KB total across this vault to fit browser storage. Remove a file or choose a smaller one.');
      return;
    }
    try {
      const encrypted = VaultEngine.encryptVaultWithKey(updated, activeVaultKey);
      const existingStored = VaultStorage.getStoredEncryptedVault();
      VaultStorage.saveEncryptedVault({
        version: 1,
        ciphertext: encrypted.ciphertext,
        nonce: encrypted.nonce,
        salt: existingStored?.salt,
        kdfParams: existingStored?.kdfParams
      });
      setVault(updated);
      setSelectedItem(updated.items.find((entry) => entry.id === item.id) || item);
    } catch (error) {
      console.error('Could not save encrypted vault', error);
      window.alert('Could not save this vault item. Browser storage may be full; remove some attachments or use smaller files.');
    }
  };

  const handleDeleteItem = (id: string) => {
    if (!vault || !activeVaultKey) return;
    const updated = VaultEngine.removeItem(vault, id);
    setVault(updated);
    if (selectedItem?.id === id) {
      setSelectedItem(updated.items[0] || null);
      setMobileView('list');
    }

    const encrypted = VaultEngine.encryptVaultWithKey(updated, activeVaultKey);
    const existingStored = VaultStorage.getStoredEncryptedVault();
    VaultStorage.saveEncryptedVault({
      version: 1,
      ciphertext: encrypted.ciphertext,
      nonce: encrypted.nonce,
      salt: existingStored?.salt,
      kdfParams: existingStored?.kdfParams
    });
  };

  const handleDownloadAttachment = (attachment: NonNullable<VaultEntry['attachments']>[number]) => {
    try {
      const bytes = base64ToBytes(attachment.data);
      const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
      const url = URL.createObjectURL(new Blob([buffer], { type: attachment.mimeType }));
      const link = document.createElement('a');
      link.href = url;
      link.download = attachment.name;
      link.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Could not download vault attachment', error);
      window.alert('Could not open this attachment. The stored file may be damaged.');
    }
  };

  const handleSyncWithServer = async () => {
    if (!vault || !activeVaultKey) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      const decryptState = (payload: { ciphertext: string; nonce: string }): CRDTVaultState =>
        JSON.parse(decryptAesGcmToString(payload, activeVaultKey));

      const [remotePayload, localPayload] = await Promise.all([
        SyncApiClient.pullEncryptedCRDTState(),
        Promise.resolve(VaultStorage.getStoredEncryptedCRDT())
      ]);
      const remoteState = remotePayload ? decryptState(remotePayload) : null;
      const localState = localPayload ? decryptState(localPayload) : null;

      // Merge the server's latest state with this device's saved baseline, then
      // apply only local changes since that baseline to avoid stale overwrites.
      let mergedState = localState && remoteState
        ? crdtMerge(localState, remoteState)
        : localState || remoteState || createCRDTState();
      const baseline = localState || remoteState || createCRDTState();
      const liveBaseline = crdtGetLiveItems(baseline);
      const currentIds = new Set(vault.items.map((item) => item.id));

      for (const item of vault.items) {
        const baselineItem = baseline.items[item.id];
        const baselinePayload = baselineItem && !baselineItem.tombstone ? baselineItem.payload : null;
        const changedLocally = !baselinePayload
          ? !mergedState.items[item.id] || mergedState.items[item.id].tombstone || item.updatedAt > mergedState.items[item.id].payload.updatedAt
          : JSON.stringify(item) !== JSON.stringify(baselinePayload) && item.updatedAt > baselinePayload.updatedAt;

        if (changedLocally) {
          mergedState = crdtUpsert(mergedState, localIdentity?.deviceId || 'unknown-device', item);
        }
      }

      // Tombstones are inferred only from a local baseline, so a stale device
      // cannot accidentally delete records it has never received.
      if (localState) {
        for (const item of liveBaseline) {
          if (!currentIds.has(item.id)) {
            mergedState = crdtDelete(mergedState, localIdentity?.deviceId || 'unknown-device', item.id);
          }
        }
      }

      const mergedVault: VaultData = {
        ...vault,
        items: crdtGetLiveItems(mergedState),
        exportedAt: Date.now()
      };
      const encryptedState = encryptAesGcm(JSON.stringify(mergedState), activeVaultKey);
      const encryptedVault = VaultEngine.encryptVaultWithKey(mergedVault, activeVaultKey);
      const existingPayload = VaultStorage.getStoredEncryptedVault();
      const vaultPayload = {
        version: 1,
        ciphertext: encryptedVault.ciphertext,
        nonce: encryptedVault.nonce,
        salt: existingPayload?.salt,
        kdfParams: existingPayload?.kdfParams
      };

      if (!(await SyncApiClient.pushEncryptedCRDTState({ version: 1, ...encryptedState }))) {
        throw new Error('Server rejected the merged sync state.');
      }
      if (!(await SyncApiClient.pushEncryptedVault(vaultPayload))) {
        throw new Error('Server rejected the merged vault.');
      }

      VaultStorage.saveEncryptedCRDT({ version: 1, ...encryptedState });
      VaultStorage.saveEncryptedVault(vaultPayload);
      setVault(mergedVault);
      setSelectedItem((current) => mergedVault.items.find((item) => item.id === current?.id) || mergedVault.items[0] || null);
      setLastSyncedTime(new Date().toLocaleTimeString());
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Sync failed. Check that both devices use the same vault key and server.';
      console.error('Sync failed', err);
      setSyncError(message);
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCopyPassword = (text: string, id: string) => {
    copyToClipboard(text);
    setCopiedId(id);
    setClipboardTimeLeft(30); // 30-second security countdown
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredItems = (vault?.items || []).filter((item) => {
    const matchesCategory = selectedCategory === 'all' || item.category === selectedCategory;
    const matchesSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.username && item.username.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.url && item.url.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const getCategoryIcon = (category: VaultCategory) => {
    switch (category) {
      case 'login':
        return <Key className="w-4 h-4 text-cyan-400" />;
      case 'secure_note':
        return <FileText className="w-4 h-4 text-emerald-400" />;
      case 'credit_card':
        return <CreditCard className="w-4 h-4 text-blue-400" />;
      case 'api_credential':
        return <Terminal className="w-4 h-4 text-purple-400" />;
      case 'identity':
        return <UserCheck className="w-4 h-4 text-amber-400" />;
    }
  };

  return (
    <div className="flex flex-col h-screen bg-[#060b13] text-slate-100 overflow-hidden">
      {/* Top Navigation Bar */}
      <header className="h-14 sm:h-16 border-b border-slate-800 bg-[#0d1527]/90 backdrop-blur-md px-3 sm:px-6 flex items-center justify-between z-10 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/20 shrink-0">
            <Shield className="w-4 h-4 sm:w-5 sm:h-5 text-black" />
          </div>
          <div className="min-w-0">
            <h1 className="font-extrabold text-sm sm:text-base tracking-tight text-white flex items-center gap-1.5 truncate">
              <span>QuantumVaultSync</span>
              <span className="hidden sm:inline-block text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                Kyber-768
              </span>
            </h1>
            <p className="hidden sm:block text-[11px] text-slate-400 truncate">Post-Quantum Cryptographic Password Manager</p>
          </div>
        </div>

        {/* Server & Security Status */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          {/* Server status pill */}
          <div
            className={`flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 rounded-full text-[10px] sm:text-xs font-semibold border ${
              isServerOnline
                ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-300'
                : 'bg-amber-950/40 border-amber-500/30 text-amber-300'
            }`}
          >
            {isServerOnline ? (
              <Cloud className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400" />
            ) : (
              <CloudOff className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400" />
            )}
            <span className="hidden md:inline">{isServerOnline ? 'ZK Relay Connected' : 'Local Offline Mode'}</span>
            <span className="md:hidden">{isServerOnline ? 'Relay' : 'Offline'}</span>
          </div>

          {/* Live Benchmark Dashboard Button */}
          <button
            onClick={() => setShowBenchmarkDashboard(true)}
            className="flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl text-xs font-semibold bg-[#14213d] hover:bg-[#1d2f54] text-cyan-300 border border-cyan-500/30 transition shadow-sm"
            title="Benchmarks"
          >
            <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden lg:inline">Benchmarks</span>
          </button>

          {/* Audit Button */}
          <button
            onClick={() => setShowAuditModal(true)}
            className="flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl text-xs font-semibold bg-[#14213d] hover:bg-[#1d2f54] text-slate-300 border border-slate-700 transition"
            title="Crypto Audit"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span className="hidden lg:inline">Crypto Audit</span>
          </button>

          {/* Pairing Button */}
          <button
            onClick={() => setShowPairingModal(true)}
            className="flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl text-xs font-bold bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 transition shadow-sm"
          >
            <QrCode className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Pair Device (QR)</span>
            <span className="sm:hidden">Pair</span>
          </button>

          {/* Sync Button */}
          {!isLocked && (
            <button
              onClick={handleSyncWithServer}
              disabled={isSyncing || !isServerOnline}
              className="flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl text-xs font-semibold bg-[#14213d] hover:bg-[#1d2f54] text-slate-300 border border-slate-700 transition disabled:opacity-40"
              title={syncError || (lastSyncedTime ? `Last synced: ${lastSyncedTime}` : 'Sync with Relay')}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin text-cyan-400' : ''}`} />
              <span className="hidden sm:inline">{isSyncing ? 'Syncing...' : syncError ? 'Sync failed' : 'Sync'}</span>
            </button>
          )}

          {/* Lock Button */}
          {!isLocked && (
            <button
              onClick={handleLockVault}
              className="flex items-center gap-1 px-2 sm:px-3 py-1 sm:py-1.5 rounded-xl text-xs font-semibold bg-red-950/40 hover:bg-red-900/50 text-red-300 border border-red-500/30 transition"
              title="Lock Vault"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lock Vault</span>
            </button>
          )}
        </div>
      </header>

      {/* Clipboard Auto-Clear Banner */}
      {clipboardTimeLeft !== null && (
        <div className="bg-cyan-950/90 border-b border-cyan-500/30 px-3 sm:px-6 py-2 flex flex-wrap items-center justify-between text-xs text-cyan-200 gap-2">
          <div className="flex items-center gap-2">
            <Timer className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span>
              Password copied. Memory wipes in{' '}
              <strong className="text-white font-mono">{clipboardTimeLeft}s</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-24 sm:w-32 h-1.5 bg-black/40 rounded-full overflow-hidden">
              <div
                className="h-full bg-cyan-400 transition-all duration-1000"
                style={{ width: `${(clipboardTimeLeft / 30) * 100}%` }}
              />
            </div>
            <button
              onClick={wipeClipboardNow}
              className="px-2 py-0.5 bg-red-950/50 hover:bg-red-900/60 text-red-300 border border-red-500/30 rounded text-[11px] font-semibold flex items-center gap-1"
            >
              <Trash className="w-3 h-3" />
              <span>Wipe</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Vault Workspace */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* Left Sidebar: Desktop Categories */}
        <aside className="hidden md:flex w-56 border-r border-slate-800 bg-[#0d1527]/50 p-4 flex-col justify-between shrink-0">
          <div className="space-y-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 px-3 py-2">
              Vault Categories
            </div>

            <button
              onClick={() => setSelectedCategory('all')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                selectedCategory === 'all'
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4" />
                <span>All Items</span>
              </div>
              <span className="text-[11px] opacity-60 font-mono">{vault?.items.length || 0}</span>
            </button>

            <button
              onClick={() => setSelectedCategory('login')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                selectedCategory === 'login'
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-cyan-400" />
                <span>Logins</span>
              </div>
              <span className="text-[11px] opacity-60 font-mono">
                {vault?.items.filter((i) => i.category === 'login').length || 0}
              </span>
            </button>

            <button
              onClick={() => setSelectedCategory('secure_note')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                selectedCategory === 'secure_note'
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <FileText className="w-4 h-4 text-emerald-400" />
                <span>Secure Notes</span>
              </div>
              <span className="text-[11px] opacity-60 font-mono">
                {vault?.items.filter((i) => i.category === 'secure_note').length || 0}
              </span>
            </button>

            <button
              onClick={() => setSelectedCategory('credit_card')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                selectedCategory === 'credit_card'
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-blue-400" />
                <span>Cards</span>
              </div>
              <span className="text-[11px] opacity-60 font-mono">
                {vault?.items.filter((i) => i.category === 'credit_card').length || 0}
              </span>
            </button>

            <button
              onClick={() => setSelectedCategory('api_credential')}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition ${
                selectedCategory === 'api_credential'
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-purple-400" />
                <span>API Keys</span>
              </div>
              <span className="text-[11px] opacity-60 font-mono">
                {vault?.items.filter((i) => i.category === 'api_credential').length || 0}
              </span>
            </button>
          </div>

          {/* Device status footprint */}
          <div className="p-3 bg-[#060b13] border border-slate-800 rounded-xl space-y-1 text-[11px]">
            <div className="text-slate-400 font-semibold">Active Device</div>
            <div className="text-white font-medium truncate">{localIdentity?.deviceName}</div>
            <div className="text-cyan-400 font-mono text-[10px]">ML-KEM-768 + ML-DSA-65</div>
          </div>
        </aside>

        {/* Middle Column: Items List */}
        <section
          className={`${
            mobileView === 'detail' ? 'hidden md:flex' : 'flex'
          } w-full md:w-80 md:border-r border-slate-800 flex-col bg-[#080e1c] shrink-0`}
        >
          {/* Mobile Horizontal Category Bar */}
          <div className="md:hidden flex items-center gap-1.5 p-2 border-b border-slate-800 bg-[#0d1527]/60 overflow-x-auto no-scrollbar shrink-0">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition ${
                selectedCategory === 'all'
                  ? 'bg-cyan-500 text-black shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              All ({vault?.items.length || 0})
            </button>
            <button
              onClick={() => setSelectedCategory('login')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition ${
                selectedCategory === 'login'
                  ? 'bg-cyan-500 text-black shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              Logins ({vault?.items.filter((i) => i.category === 'login').length || 0})
            </button>
            <button
              onClick={() => setSelectedCategory('secure_note')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition ${
                selectedCategory === 'secure_note'
                  ? 'bg-cyan-500 text-black shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              Notes ({vault?.items.filter((i) => i.category === 'secure_note').length || 0})
            </button>
            <button
              onClick={() => setSelectedCategory('credit_card')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition ${
                selectedCategory === 'credit_card'
                  ? 'bg-cyan-500 text-black shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              Cards ({vault?.items.filter((i) => i.category === 'credit_card').length || 0})
            </button>
            <button
              onClick={() => setSelectedCategory('api_credential')}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition ${
                selectedCategory === 'api_credential'
                  ? 'bg-cyan-500 text-black shadow'
                  : 'bg-slate-800/80 text-slate-300 hover:text-white'
              }`}
            >
              API Keys ({vault?.items.filter((i) => i.category === 'api_credential').length || 0})
            </button>
          </div>

          {/* Search & Add button */}
          <div className="p-3 border-b border-slate-800 flex items-center gap-2">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search encrypted vault..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#060b13] border border-slate-800 focus:border-cyan-400 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white outline-none transition"
              />
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-2.5" />
            </div>

            <button
              onClick={() => {
                setEditingItem(null);
                setShowItemModal(true);
              }}
              className="p-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl shadow-md shadow-cyan-500/20 transition"
              title="Add New Item"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {filteredItems.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                No vault items found.
              </div>
            ) : (
              filteredItems.map((item) => (
                <div
                  key={item.id}
                  onClick={() => {
                    setSelectedItem(item);
                    setMobileView('detail');
                  }}
                  className={`p-3 rounded-xl cursor-pointer transition flex items-center justify-between border ${
                    selectedItem?.id === item.id
                      ? 'bg-cyan-950/40 border-cyan-500/40 text-white'
                      : 'border-transparent hover:bg-slate-800/40 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-3 truncate">
                    <div className="w-8 h-8 rounded-lg bg-[#060b13] border border-slate-800 flex items-center justify-center shrink-0">
                      {getCategoryIcon(item.category)}
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-bold text-white truncate">{item.title}</div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {item.username || item.url || 'No username'}
                      </div>
                    </div>
                  </div>

                  {item.password && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleCopyPassword(item.password!, item.id);
                      }}
                      className="p-1.5 text-slate-400 hover:text-cyan-300 transition"
                      title="Copy Password"
                    >
                      {copiedId === item.id ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </section>

        {/* Right Detail Pane */}
        <main
          className={`${
            mobileView === 'detail' ? 'flex' : 'hidden md:flex'
          } flex-1 overflow-y-auto bg-[#060b13] p-4 sm:p-8 flex-col justify-between`}
        >
          {/* Mobile Back Button Header */}
          <div className="md:hidden pb-3 border-b border-slate-800 mb-4 flex items-center justify-between">
            <button
              onClick={() => setMobileView('list')}
              className="flex items-center gap-1.5 text-xs text-cyan-400 font-bold px-3 py-1.5 rounded-xl bg-cyan-950/60 border border-cyan-500/30 transition hover:bg-cyan-900/60"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to List</span>
            </button>
            <span className="text-[11px] text-slate-400 font-mono">
              {filteredItems.length} items in vault
            </span>
          </div>

          {selectedItem ? (
            <div className="max-w-2xl space-y-6">
              {/* Item Header */}
              <div className="flex items-start justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#0d1527] border border-cyan-500/30 flex items-center justify-center shadow-lg shadow-cyan-500/10">
                    {getCategoryIcon(selectedItem.category)}
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">{selectedItem.title}</h2>
                    <span className="text-xs uppercase font-semibold text-cyan-400 tracking-wider">
                      {selectedItem.category.replace('_', ' ')}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      setEditingItem(selectedItem);
                      setShowItemModal(true);
                    }}
                    className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition"
                    title="Edit Item"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteItem(selectedItem.id)}
                    className="p-2 bg-red-950/40 hover:bg-red-900/50 text-red-300 border border-red-500/30 rounded-xl transition"
                    title="Delete Item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Item Fields */}
              <div className="space-y-4">
                {selectedItem.username && (
                  <div className="p-4 bg-[#0d1527] border border-slate-800 rounded-xl">
                    <div className="text-[11px] font-semibold uppercase text-slate-400 mb-1">
                      Username / Identifier
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-white">{selectedItem.username}</span>
                      <button
                        onClick={() => handleCopyPassword(selectedItem.username!, 'user')}
                        className="text-slate-400 hover:text-white"
                      >
                        {copiedId === 'user' ? (
                          <Check className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {selectedItem.password && (
                  <div className="p-4 bg-[#0d1527] border border-slate-800 rounded-xl">
                    <div className="text-[11px] font-semibold uppercase text-slate-400 mb-1">
                      Password
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono text-cyan-300 tracking-wider">
                        {showPasswordMap[selectedItem.id]
                          ? selectedItem.password
                          : '••••••••••••••••••••'}
                      </span>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={() =>
                            setShowPasswordMap((prev) => ({
                              ...prev,
                              [selectedItem.id]: !prev[selectedItem.id]
                            }))
                          }
                          className="text-slate-400 hover:text-white"
                        >
                          {showPasswordMap[selectedItem.id] ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                        <button
                          onClick={() => handleCopyPassword(selectedItem.password!, selectedItem.id)}
                          className="text-slate-400 hover:text-white"
                        >
                          {copiedId === selectedItem.id ? (
                            <Check className="w-4 h-4 text-emerald-400" />
                          ) : (
                            <Copy className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {selectedItem.url && (
                  <div className="p-4 bg-[#0d1527] border border-slate-800 rounded-xl">
                    <div className="text-[11px] font-semibold uppercase text-slate-400 mb-1">
                      Website URL
                    </div>
                    <div className="flex items-center justify-between">
                      <a
                        href={selectedItem.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-cyan-400 hover:underline flex items-center gap-1 truncate"
                      >
                        <span>{selectedItem.url}</span>
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  </div>
                )}

                {selectedItem.notes && (
                  <div className="p-4 bg-[#0d1527] border border-slate-800 rounded-xl">
                    <div className="text-[11px] font-semibold uppercase text-slate-400 mb-1">
                      Secure Notes
                    </div>
                    <p className="text-xs text-slate-300 whitespace-pre-wrap font-mono">
                      {selectedItem.notes}
                    </p>
                  </div>
                )}

                {selectedItem.attachments && selectedItem.attachments.length > 0 && (
                  <div className="p-4 bg-[#0d1527] border border-slate-800 rounded-xl space-y-2">
                    <div className="text-[11px] font-semibold uppercase text-slate-400 mb-1 flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5" /> Secure Files ({selectedItem.attachments.length})
                    </div>
                    {selectedItem.attachments.map((attachment) => (
                      <div key={attachment.id} className="flex items-center justify-between gap-3 px-3 py-2 bg-[#060b13] border border-slate-800 rounded-lg">
                        <div className="min-w-0">
                          <div className="text-sm text-slate-200 truncate">{attachment.name}</div>
                          <div className="text-[10px] text-slate-500">{Math.ceil(attachment.size / 1024)} KB · {attachment.mimeType}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDownloadAttachment(attachment)}
                          className="p-2 text-cyan-300 hover:text-cyan-100 hover:bg-cyan-950/50 rounded-lg transition"
                          title={`Download ${attachment.name}`}
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    <p className="text-[10px] text-slate-500">Attachments are protected by vault encryption and included in manual device sync. 256 KB total attachment limit per vault.</p>
                  </div>
                )}
              </div>

              {/* Metadata */}
              <div className="text-[11px] text-slate-500 pt-4 border-t border-slate-800 flex justify-between">
                <span>Created: {new Date(selectedItem.createdAt).toLocaleString()}</span>
                <span>Last Updated: {new Date(selectedItem.updatedAt).toLocaleString()}</span>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center flex-1 text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#0d1527] border border-slate-800 flex items-center justify-center text-slate-500 mb-3">
                <Shield className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-white">No Item Selected</h3>
              <p className="text-xs text-slate-400 max-w-sm mt-1">
                Select an item from the list to view its decrypted credentials, or add a new entry.
              </p>
            </div>
          )}

          {/* Footer Security Badge */}
          <div className="mt-8 p-3 rounded-xl bg-[#0d1527] border border-cyan-500/20 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              <span>
                Vault encrypted with <strong className="text-white">AES-256-GCM</strong> &bull; Pairing with <strong className="text-white">ML-KEM-768</strong> &bull; Attestation with <strong className="text-white">ML-DSA-65</strong>
              </span>
            </div>
            <span className="text-[11px] text-slate-500 font-mono">NIST FIPS 203 & 204 Compliant</span>
          </div>
        </main>
      </div>

      {/* Modals */}
      {isLocked && (
        <UnlockModal
          onUnlocked={handleUnlocked}
          isInitialSetup={isInitialSetup}
          onPairDevice={() => setShowPairingModal(true)}
        />
      )}

      {showPairingModal && localIdentity && (
        <PairingModal
          isOpen={showPairingModal}
          onClose={() => setShowPairingModal(false)}
          activeVaultKey={activeVaultKey}
          onVaultSyncedViaPairing={async (recoveredKey) => {
            const syncedPayload = await SyncApiClient.pullEncryptedVault();
            if (!syncedPayload) {
              throw new Error('Pairing succeeded, but no parent vault was available to sync.');
            }

            // Decrypt before persisting or unlocking so a bad/mismatched payload
            // cannot leave this device in a partially paired state.
            const decrypted = VaultEngine.decryptVaultWithKey(
              syncedPayload.ciphertext,
              syncedPayload.nonce,
              recoveredKey
            );

            VaultStorage.saveEncryptedVault(syncedPayload);
            setActiveVaultKey(recoveredKey);
            setVault(decrypted);
            setIsLocked(false);
            setIsInitialSetup(false);
            setSelectedItem(decrypted.items[0] || null);
            setLastSyncedTime(new Date().toLocaleTimeString());
          }}
          localIdentity={localIdentity}
        />
      )}

      {showItemModal && (
        <ItemModal
          isOpen={showItemModal}
          onClose={() => setShowItemModal(false)}
          onSave={handleSaveItem}
          initialItem={editingItem}
        />
      )}

      {showAuditModal && localIdentity && (
        <QuantumAuditModal
          isOpen={showAuditModal}
          onClose={() => setShowAuditModal(false)}
          localIdentity={localIdentity}
        />
      )}

      {showBenchmarkDashboard && (
        <BenchmarkDashboard
          isOpen={showBenchmarkDashboard}
          onClose={() => setShowBenchmarkDashboard(false)}
        />
      )}
    </div>
  );
};

export default App;

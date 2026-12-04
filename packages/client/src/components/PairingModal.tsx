import React, { useState, useEffect, useRef } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  QrCode,
  Smartphone,
  ShieldCheck,
  CheckCircle,
  Copy,
  Check,
  RefreshCw,
  Send,
  AlertCircle,
  X,
  Camera,
  VideoOff,
  Globe,
  Info,
  ExternalLink,
  ArrowRight
} from 'lucide-react';
import {
  PairingQRData,
  encodePairingQR,
  decodePairingQR,
  hybridEncapsulate,
  hybridDecapsulate,
  encryptAesGcm,
  decryptAesGcmToString,
  bytesToBase64,
  base64ToBytes
} from '@quantum-vault/crypto-core';
import { LocalDeviceIdentity } from '../services/vault-storage';
import { VaultStorage } from '../services/vault-storage';
import { SyncApiClient } from '../services/api';
import { copyToClipboard } from '../services/clipboard';

interface PairingModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeVaultKey: Uint8Array | null;
  onVaultSyncedViaPairing: (decryptedKey: Uint8Array) => Promise<void>;
  localIdentity: LocalDeviceIdentity;
  initialScannedText?: string;
}

export const PairingModal: React.FC<PairingModalProps> = ({
  isOpen,
  onClose,
  activeVaultKey,
  onVaultSyncedViaPairing,
  localIdentity,
  initialScannedText = ''
}) => {
  const [mode, setMode] = useState<'phone_guide' | 'receive' | 'authorize'>('receive');
  const [copied, setCopied] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [pairingPayloadStr, setPairingPayloadStr] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [isWaitingForResponse, setIsWaitingForResponse] = useState(false);
  const [pairingSuccess, setPairingSuccess] = useState(false);
  const [showRawString, setShowRawString] = useState(false);

  // Authorize mode states
  const [scannedQRText, setScannedQRText] = useState(initialScannedText);
  const [authorizeError, setAuthorizeError] = useState<string | null>(null);
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [authSuccess, setAuthSuccess] = useState(false);

  // Live Camera states
  const [isCameraActive, setIsCameraActive] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const scanTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Network IP discovery
  const [lanIp, setLanIp] = useState<string>('');
  const [allIps, setAllIps] = useState<string[]>([]);
  const [customIp, setCustomIp] = useState<string>('');
  const [pairingError, setPairingError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      SyncApiClient.getNetworkInfo().then((info) => {
        if (info && info.lanIp) {
          setLanIp(info.lanIp);
          setAllIps(info.allIps || [info.lanIp]);
          if (!customIp) {
            setCustomIp(info.lanIp);
          }
        }
      });
    }
  }, [isOpen]);

  // Compute dynamic phone app URL (uses real LAN IP instead of localhost)
  const resolvedIp = customIp || lanIp || (typeof window !== 'undefined' ? window.location.hostname : 'localhost');
  const isLocalHost = resolvedIp === 'localhost' || resolvedIp === '127.0.0.1';
  const effectiveIp = isLocalHost && lanIp ? lanIp : resolvedIp;
  const phoneAppUrl = `http://${effectiveIp}:3000`;

  // Stop camera helper
  const stopCamera = () => {
    if (scanTimerRef.current) {
      clearInterval(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setIsCameraActive(false);
  };

  const startCamera = async () => {
    // Camera access is blocked on insecure origins (plain http over LAN).
    if (typeof window !== 'undefined' && !window.isSecureContext) {
      setAuthorizeError(
        'Camera access requires a secure (HTTPS) URL. Use a tunneling service like localtunnel (`npx localtunnel --port 3000`) and open the provided HTTPS URL on your phone.'
      );
      return;
    }
    try {
      setAuthorizeError(null);
      const detectorConstructor = (window as Window & {
        BarcodeDetector?: new (options?: { formats: string[] }) => {
          detect: (source: CanvasImageSource) => Promise<Array<{ rawValue: string }>>;
        };
      }).BarcodeDetector;
      if (!detectorConstructor) {
        setAuthorizeError(
          'This browser cannot scan QR codes directly. Copy the pairing string from the new device and paste it below.'
        );
        return;
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setIsCameraActive(true);
      const detector = new detectorConstructor({ formats: ['qr_code'] });
      scanTimerRef.current = setInterval(async () => {
        const video = videoRef.current;
        if (!video || video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA || isAuthorizing) return;
        try {
          const codes = await detector.detect(video);
          const value = codes[0]?.rawValue;
          if (value) {
            setScannedQRText(value);
            stopCamera();
            setAuthorizeError('QR code captured. Tap "Encapsulate Key & Authorize Device" to continue.');
          }
        } catch {
          // Ignore transient frame decode errors while the camera is running.
        }
      }, 300);
    } catch (err: any) {
      setAuthorizeError(
        'Unable to access camera. Use localhost/HTTPS, allow camera permission, or paste the pairing code below.'
      );
    }
  };

  useEffect(() => {
    if (initialScannedText) {
      setScannedQRText(initialScannedText);
      setMode('authorize');
    }
  }, [initialScannedText]);

  // Auto-start camera when entering Authorize mode; stop when leaving.
  useEffect(() => {
    if (isOpen && mode === 'authorize') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, mode]);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  // Initialize pairing session for "Receive" mode
  useEffect(() => {
    if (isOpen && mode === 'receive') {
      stopCamera();
      const newSessionId = `session-${Math.random().toString(36).substring(2, 9)}`;
      setSessionId(newSessionId);
      setPairingSuccess(false);
      setPairingError(null);
      setIsWaitingForResponse(false);

      const qrPayload: PairingQRData = {
        protocolVersion: 1,
        sessionId: newSessionId,
        deviceId: localIdentity.deviceId,
        deviceName: localIdentity.deviceName,
        mlKemPublicKey: bytesToBase64(localIdentity.mlKemKeyPair.publicKey),
        x25519PublicKey: bytesToBase64(localIdentity.x25519KeyPair.publicKey),
        timestamp: Date.now()
      };

      const encoded = encodePairingQR(qrPayload);
      setPairingPayloadStr(encoded);

      // Register session with zero-knowledge sync server
      SyncApiClient.initiatePairing({
        sessionId: newSessionId,
        deviceId: localIdentity.deviceId,
        deviceName: localIdentity.deviceName,
        mlKemPublicKey: bytesToBase64(localIdentity.mlKemKeyPair.publicKey),
        x25519PublicKey: bytesToBase64(localIdentity.x25519KeyPair.publicKey)
      }).then((started) => {
        if (!started) throw new Error('The sync server rejected the pairing session.');
        setIsWaitingForResponse(true);
      }).catch((error: unknown) => {
        setPairingError(error instanceof Error ? error.message : 'Could not reach the sync server.');
      });
    }
  }, [isOpen, mode, localIdentity]);

  // Polling for response when in "Receive" mode
  useEffect(() => {
    let interval: any = null;
    if (isWaitingForResponse && sessionId && !pairingSuccess) {
      interval = setInterval(async () => {
        try {
          const status = await SyncApiClient.pollPairingStatus(sessionId);
          if (status.isAnswered && status.response) {
            // Decapsulate hybrid keys
            const resp = status.response;
            const hybridSharedKey = hybridDecapsulate(
              {
                kemCiphertext: base64ToBytes(resp.kemCiphertext),
                ephemeralX25519Pk: base64ToBytes(resp.ephemeralX25519Pk)
              },
              {
                mlKemSecretKey: localIdentity.mlKemKeyPair.secretKey,
                x25519SecretKey: localIdentity.x25519KeyPair.secretKey
              }
            );

            // Decrypt the vault key
            const rawVaultKeyHex = decryptAesGcmToString(
              { ciphertext: resp.encryptedVaultKey, nonce: resp.nonce },
              hybridSharedKey
            );

            const recoveredKey = base64ToBytes(rawVaultKeyHex);
            await onVaultSyncedViaPairing(recoveredKey);
            clearInterval(interval);
            setIsWaitingForResponse(false);
            setPairingSuccess(true);
          }
        } catch (e) {
          setPairingError(e instanceof Error ? e.message : 'Pairing is waiting for a valid response.');
        }
      }, 2000);
    }
    return () => clearInterval(interval);
  }, [isWaitingForResponse, sessionId, pairingSuccess, localIdentity]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    const success = await copyToClipboard(pairingPayloadStr);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      setShowRawString(true);
    }
  };

  const handleCopyUrl = async () => {
    const success = await copyToClipboard(phoneAppUrl);
    if (success) {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    }
  };

  const handleAuthorizeScan = async () => {
    setAuthorizeError(null);
    if (!scannedQRText) {
      setAuthorizeError('Please paste or scan a valid pairing QR string.');
      return;
    }
    if (!activeVaultKey) {
      setAuthorizeError('Current device vault is locked. Unlock before pairing.');
      return;
    }

    setIsAuthorizing(true);
    try {
      const decodedQR = decodePairingQR(scannedQRText.trim());

      // 1. Hybrid KEM Encapsulation to recipient's public keys
      const hybridEncaps = hybridEncapsulate({
        mlKemPublicKey: base64ToBytes(decodedQR.mlKemPublicKey),
        x25519PublicKey: base64ToBytes(decodedQR.x25519PublicKey)
      });

      // 2. Encrypt vault key with derived hybrid shared key
      const vaultKeyBase64 = bytesToBase64(activeVaultKey);
      const encryptedVault = encryptAesGcm(vaultKeyBase64, hybridEncaps.sharedKey);

      // 3. Dispatch response to sync server
      const responsePayload = {
        kemCiphertext: bytesToBase64(hybridEncaps.ciphertexts.kemCiphertext),
        ephemeralX25519Pk: bytesToBase64(hybridEncaps.ciphertexts.ephemeralX25519Pk),
        encryptedVaultKey: encryptedVault.ciphertext,
        nonce: encryptedVault.nonce
      };

      // Publish the current encrypted vault before completing pairing so the
      // receiving device can immediately download it with the recovered key.
      const storedVault = VaultStorage.getStoredEncryptedVault();
      if (!storedVault || !(await SyncApiClient.pushEncryptedVault(storedVault))) {
        throw new Error('Could not upload the current vault to the sync server.');
      }

      // Register this device
      const registered = await SyncApiClient.registerDevice({
        deviceId: localIdentity.deviceId,
        deviceName: localIdentity.deviceName,
        mlKemPublicKey: bytesToBase64(localIdentity.mlKemKeyPair.publicKey),
        x25519PublicKey: bytesToBase64(localIdentity.x25519KeyPair.publicKey),
        createdAt: Date.now()
      });
      if (!registered) {
        throw new Error('Could not register this device with the sync server.');
      }

      // Respond to target session
      const targetSessionId = decodedQR.sessionId || sessionId;
      if (targetSessionId) {
        const responded = await SyncApiClient.respondToPairing(targetSessionId, responsePayload);
        if (!responded) {
          throw new Error('Pairing response was not accepted by the sync server.');
        }
      } else {
        throw new Error('The pairing QR code does not contain a session ID.');
      }

      setAuthSuccess(true);
      stopCamera();
    } catch (err: any) {
      setAuthorizeError(err?.message || 'Failed to authorize device.');
    } finally {
      setIsAuthorizing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-md p-2 sm:p-4">
      <div className="w-full max-w-xl bg-[#0d1527] border border-cyan-500/30 rounded-2xl p-4 sm:p-6 shadow-2xl shadow-cyan-950/50 relative max-h-[92vh] overflow-y-auto">
        <button
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="absolute right-3 top-3 sm:right-4 sm:top-4 text-slate-400 hover:text-white transition p-1"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 sm:gap-3 mb-4 sm:mb-6 pr-6">
          <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg sm:text-xl font-bold text-white flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span>Post-Quantum Pairing</span>
              <span className="text-[10px] bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 px-2 py-0.5 rounded-full font-mono">
                ML-KEM-768
              </span>
            </h3>
            <p className="text-[11px] sm:text-xs text-slate-400">
              Exchange quantum-resistant keys using visual out-of-band QR transfer
            </p>
          </div>
        </div>

        {/* Tab selection */}
        <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#060b13] p-1 mb-4 sm:mb-6 border border-slate-800 text-[11px] sm:text-xs">
          <button
            onClick={() => {
              stopCamera();
              setMode('phone_guide');
            }}
            className={`py-2 px-1 font-semibold rounded-lg transition flex items-center justify-center gap-1 ${
              mode === 'phone_guide'
                ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span><span className="sm:hidden">1. Phone</span><span className="hidden sm:inline">1. Open on Phone</span></span>
          </button>

          <button
            onClick={() => {
              stopCamera();
              setMode('receive');
            }}
            className={`py-2 px-1 font-semibold rounded-lg transition flex items-center justify-center gap-1 ${
              mode === 'receive'
                ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <QrCode className="w-3.5 h-3.5 shrink-0" />
            <span><span className="sm:hidden">2. Show QR</span><span className="hidden sm:inline">2. Show Pairing QR</span></span>
          </button>

          <button
            onClick={() => setMode('authorize')}
            className={`py-2 px-1 font-semibold rounded-lg transition flex items-center justify-center gap-1 ${
              mode === 'authorize'
                ? 'bg-cyan-500 text-black shadow-md shadow-cyan-500/20'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span><span className="sm:hidden">3. Authorize</span><span className="hidden sm:inline">3. Authorize Device</span></span>
          </button>
        </div>

        {/* TAB 1: PHONE GUIDE */}
        {mode === 'phone_guide' && (
          <div className="space-y-4">
            <div className="p-3 bg-cyan-950/30 border border-cyan-500/30 rounded-xl text-xs text-cyan-200 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-white block mb-0.5">Why standard phone cameras don't decrypt alone:</strong>
                Your phone's default Camera app is just a generic text reader. It doesn't have the NIST ML-KEM-768 lattice engine to decrypt keys. To pair, your phone must open the <strong>QuantumVaultSync web app</strong>!
              </div>
            </div>

            <div className="flex flex-col items-center justify-center p-3 sm:p-4 bg-white rounded-xl shadow-inner max-w-full overflow-hidden">
              <QRCodeSVG
                value={phoneAppUrl}
                size={190}
                level="M"
                includeMargin={true}
                className="max-w-[190px] h-auto"
              />
              <span className="text-[11px] font-mono text-slate-800 font-bold mt-2 text-center">
                Scan with normal phone camera to open app on phone
              </span>
            </div>

            <div className="p-3 bg-[#060b13] border border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Laptop LAN IP / Access URL:</span>
                <button
                  onClick={handleCopyUrl}
                  className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition text-xs"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedUrl ? 'Copied' : 'Copy URL'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={effectiveIp}
                  onChange={(e) => setCustomIp(e.target.value)}
                  placeholder="Enter laptop Wi-Fi IP (e.g. 10.50.45.19 or 192.168.x.x)"
                  className="flex-1 bg-black/60 border border-slate-700 rounded-lg px-2.5 py-1 text-xs font-mono text-cyan-300 outline-none focus:border-cyan-400"
                />
                <span className="text-xs text-slate-400 font-mono">:3000</span>
              </div>
              {allIps.length > 1 && (
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-slate-500">Detected addresses:</span>
                  <select
                    value={effectiveIp}
                    onChange={(event) => setCustomIp(event.target.value)}
                    className="flex-1 bg-black/60 border border-slate-700 rounded-lg px-2 py-1 text-xs font-mono text-cyan-300"
                  >
                    {allIps.map((ip) => <option key={ip} value={ip}>{ip}</option>)}
                  </select>
                </div>
              )}
              <p className="text-[10px] text-slate-500">The phone needs access to this computer on ports 3000 (web app) and 8080 (sync server).</p>
            </div>

            <div className="p-3 bg-amber-950/20 border border-amber-500/20 rounded-xl text-xs text-amber-200/90 space-y-1">
              <strong className="block text-amber-300">Campus / Public Wi-Fi Notice:</strong>
              <p className="text-[11px] text-slate-400">
                Keep both devices on the same Wi-Fi or connect the laptop to the phone hotspot. If the page opens but pairing stays waiting, the network/firewall may be blocking port 8080.
              </p>
              <div className="pt-1 text-[11px] text-cyan-300">
                <strong>Instant Workaround:</strong> Turn on your phone's <em>Mobile Hotspot</em> and connect your laptop to it, <strong>OR</strong> test pairing in 2 seconds using a second browser window on this laptop!
              </div>
            </div>

            <div className="p-3 bg-[#0d1527] border border-slate-800 rounded-xl text-xs text-slate-300 space-y-2">
              <div className="font-bold text-white flex items-center gap-1.5">
                <ArrowRight className="w-4 h-4 text-cyan-400" />
                <span>Pairing Steps in 30 Seconds:</span>
              </div>
              <ol className="list-decimal list-inside space-y-1 text-slate-400 text-[11px]">
                <li>Scan the QR code above with your phone camera to open the app on your phone.</li>
                <li>On your phone, tap <strong>"Pair Device"</strong> &rarr; <strong>"2. Show Pairing QR"</strong>.</li>
                <li>On this computer, tap <strong>"3. Authorize Device"</strong> and point your laptop camera at the phone's QR code (or paste the code).</li>
                <li>Your laptop encapsulates the vault key via <strong>ML-KEM-768</strong> and your phone instantly unlocks!</li>
              </ol>
            </div>
          </div>
        )}

        {/* TAB 2: RECEIVE / SHOW PAIRING QR */}
        {mode === 'receive' && (
          <div className="space-y-4">
            {pairingSuccess ? (
              <div className="p-6 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-center">
                <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
                <h4 className="text-lg font-bold text-white">Device Successfully Paired!</h4>
                <p className="text-xs text-slate-300 mt-1">
                  Vault sync key decapsulated via Hybrid ML-KEM-768 + X25519.
                </p>
                <button
                  onClick={onClose}
                  className="mt-4 px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-lg transition"
                >
                  Done
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs text-slate-300">
                  This QR code contains this device's <strong>1,184-byte ML-KEM-768</strong> public key. Have your primary unlocked device scan this code under <strong>"3. Authorize Device"</strong>.
                </p>

                <div className="flex flex-col items-center justify-center p-4 bg-white rounded-xl shadow-inner">
                  {pairingPayloadStr ? (
                    <QRCodeSVG
                      value={pairingPayloadStr}
                      size={240}
                      level="L"
                      includeMargin={true}
                    />
                  ) : (
                    <div className="w-60 h-60 flex items-center justify-center text-slate-400 text-xs">
                      Generating ML-KEM-768 Keypair...
                    </div>
                  )}
                </div>

                <div className="p-3 bg-[#060b13] border border-slate-800 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-mono text-[11px] truncate max-w-[200px]">
                      Session ID: {sessionId}
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setShowRawString(!showRawString)}
                        className="text-xs text-slate-400 hover:text-white transition px-2 py-0.5 rounded bg-slate-800/60 border border-slate-700"
                      >
                        {showRawString ? 'Hide Text' : 'View Text'}
                      </button>
                      <button
                        onClick={handleCopy}
                        className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition px-2 py-0.5 rounded bg-cyan-950/40 border border-cyan-500/30"
                      >
                        {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        <span>{copied ? 'Copied!' : 'Copy Pairing String'}</span>
                      </button>
                    </div>
                  </div>

                  {showRawString && (
                    <div className="space-y-1 pt-1">
                      <textarea
                        readOnly
                        value={pairingPayloadStr}
                        onClick={(e) => (e.target as HTMLTextAreaElement).select()}
                        className="w-full h-24 bg-black/80 border border-cyan-500/40 rounded-lg p-2 text-[10px] font-mono text-cyan-200 select-all outline-none resize-none"
                      />
                      <div className="text-[10px] text-slate-400 flex items-center justify-between">
                        <span>Click box to select all text.</span>
                        <span className="text-cyan-400">{pairingPayloadStr.length} characters</span>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-xs text-cyan-300">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Listening on Zero-Knowledge Sync Server for primary device...</span>
                  </div>
                  {pairingError && (
                    <div role="alert" className="text-[11px] text-amber-300">{pairingError}</div>
                  )}
                </div>
              </>
            )}
          </div>
        )}

        {/* TAB 3: AUTHORIZE PRIMARY DEVICE */}
        {mode === 'authorize' && (
          <div className="space-y-4">
            {authSuccess ? (
              <div className="p-6 bg-emerald-950/40 border border-emerald-500/30 rounded-xl text-center">
                <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-2" />
                <h4 className="text-lg font-bold text-white">New Device Authorized!</h4>
                <p className="text-xs text-slate-300 mt-1">
                  Vault key encapsulated to target ML-KEM-768 public key and published to relay.
                </p>
                <button
                  onClick={onClose}
                  className="mt-4 px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs rounded-lg transition"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <p className="text-xs text-slate-300">
                  Scan the pairing QR code from the new device using your camera, or paste its pairing string below:
                </p>

                {/* Camera Scanner Section */}
                <div className="border border-slate-800 rounded-xl overflow-hidden bg-[#060b13]">
                  {isCameraActive ? (
                    <div className="relative">
                      <video
                        ref={videoRef}
                        className="w-full h-48 object-cover bg-black"
                        playsInline
                        muted
                      />
                      <div className="absolute inset-0 border-2 border-cyan-400/50 m-6 rounded-lg pointer-events-none animate-pulse" />
                      <button
                        onClick={stopCamera}
                        className="absolute top-2 right-2 px-2.5 py-1 bg-black/70 hover:bg-black text-red-300 text-xs rounded-lg flex items-center gap-1"
                      >
                        <VideoOff className="w-3 h-3" />
                        <span>Stop Camera</span>
                      </button>
                    </div>
                  ) : (
                    <div className="p-4 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <Camera className="w-4 h-4 text-cyan-400" />
                        <span>Scan the target device's QR code with your webcam</span>
                      </div>
                      <button
                        onClick={startCamera}
                        className="px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-xs font-semibold rounded-lg transition flex items-center gap-1.5"
                      >
                        <Camera className="w-3.5 h-3.5" />
                        <span>Open Camera</span>
                      </button>
                    </div>
                  )}
                </div>

                {authorizeError && (
                  <div className="p-3 bg-red-950/50 border border-red-500/30 rounded-xl text-red-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{authorizeError}</span>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">
                    Pairing String (or paste payload from new device)
                  </label>
                  <textarea
                    rows={3}
                    value={scannedQRText}
                    onChange={(e) => setScannedQRText(e.target.value)}
                    placeholder="qvs://pair?d=... or paste string copied from new device"
                    className="w-full bg-[#060b13] border border-slate-700 focus:border-cyan-400 rounded-xl p-3 text-xs font-mono text-cyan-200 outline-none transition resize-none"
                  />
                </div>

                <button
                  onClick={handleAuthorizeScan}
                  disabled={isAuthorizing}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-bold py-2.5 px-4 rounded-xl shadow-lg shadow-cyan-500/20 text-xs transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  {isAuthorizing ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4" />
                  )}
                  <span>Encapsulate Key &amp; Authorize Device</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

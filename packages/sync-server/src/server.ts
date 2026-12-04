import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import os from 'node:os';
import { MemorySyncStorage } from './storage.js';
import {
  DeviceKeyBundle,
  DeviceSigningBundle,
  EncryptedPayload,
  EncapsulatedVaultResponse
} from '@quantum-vault/crypto-core';

export function createSyncServer() {
  const app = Fastify({
    logger: { level: process.env.LOG_LEVEL || 'info' },
    disableRequestLogging: true,
    bodyLimit: 2 * 1024 * 1024
  });
  const storage = new MemorySyncStorage();

  // Active WebSocket clients set
  const wsClients = new Set<any>();

  app.register(cors, {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
  });

  app.register(websocket);

  // Broadcast event helper
  const broadcast = (event: string, data?: any) => {
    const payload = JSON.stringify({ event, data, timestamp: Date.now() });
    for (const socket of wsClients) {
      if (socket.readyState === 1 /* OPEN */) {
        socket.send(payload);
      }
    }
  };

  // WebSocket Live Sync Channel
  app.register(async function (fastify) {
    fastify.get('/ws/sync', { websocket: true }, (connection /* SocketStream */) => {
      const socket = connection.socket;
      wsClients.add(socket);
      app.log.info({ connectedClients: wsClients.size }, 'WebSocket client connected');

      socket.send(
        JSON.stringify({
          event: 'CONNECTED',
          message: 'Connected to QuantumVaultSync Zero-Knowledge Real-Time Relay',
          timestamp: Date.now()
        })
      );

      socket.on('close', () => {
        wsClients.delete(socket);
        app.log.info({ connectedClients: wsClients.size }, 'WebSocket client disconnected');
      });
    });
  });

  // Health check & Server info
  app.get('/api/health', async () => {
    return {
      status: 'healthy',
      server: 'QuantumVaultSync Zero-Knowledge Relay (FIPS 203 + FIPS 204)',
      postQuantumSupported: true,
      algorithms: [
        'ML-KEM-768 (NIST FIPS 203)',
        'ML-DSA-65 (NIST FIPS 204)',
        'X25519 (RFC 7748)',
        'Argon2id (RFC 9106)',
        'AES-256-GCM'
      ],
      connectedClients: wsClients.size,
      timestamp: Date.now()
    };
  });

  // Local Network discovery info (resolves real LAN IP for phone QR scanning)
  app.get('/api/network-info', async () => {
    const interfaces = os.networkInterfaces();
    const addresses: string[] = [];
    for (const name of Object.keys(interfaces)) {
      for (const net of interfaces[name] || []) {
        if (net.family === 'IPv4' && !net.internal) {
          addresses.push(net.address);
        }
      }
    }
    return {
      lanIp: addresses[0] || 'localhost',
      allIps: addresses,
      clientPort: 3000,
      serverPort: 8080
    };
  });

  // 1. Device Registry (supports classical & signed bundles)
  app.post<{ Body: DeviceKeyBundle | DeviceSigningBundle }>('/api/devices/register', async (req, reply) => {
    const bundle = req.body;
    if (!bundle.deviceId || !bundle.mlKemPublicKey || !bundle.x25519PublicKey) {
      return reply.status(400).send({ error: 'Missing device registration fields' });
    }
    storage.registerDevice(bundle);
    app.log.info({ deviceId: bundle.deviceId, deviceName: bundle.deviceName }, 'Device registered');
    broadcast('DEVICE_REGISTERED', { deviceId: bundle.deviceId, deviceName: bundle.deviceName });
    return { success: true, deviceId: bundle.deviceId };
  });

  app.get('/api/devices', async () => {
    return { devices: storage.getAllDevices() };
  });

  app.get<{ Params: { id: string } }>('/api/devices/:id/keys', async (req, reply) => {
    const device = storage.getDevice(req.params.id);
    if (!device) {
      return reply.status(404).send({ error: 'Device not found' });
    }
    return device;
  });

  // 2. Out-of-band Pairing Sessions
  app.post<{
    Body: {
      sessionId: string;
      deviceId: string;
      deviceName: string;
      mlKemPublicKey: string;
      x25519PublicKey: string;
      mlDsaPublicKey?: string;
    };
  }>('/api/pairing/initiate', async (req, reply) => {
    const { sessionId, deviceId, deviceName, mlKemPublicKey, x25519PublicKey, mlDsaPublicKey } = req.body;
    if (!sessionId || !deviceId || !mlKemPublicKey || !x25519PublicKey) {
      return reply.status(400).send({ error: 'Missing required pairing initiate fields' });
    }

    const session = storage.createPairingSession(sessionId, {
      deviceId,
      deviceName,
      mlKemPublicKey,
      x25519PublicKey,
      mlDsaPublicKey
    });

    app.log.info(
      { sessionId, deviceId, deviceName, expiresAt: session.expiresAt },
      'Pairing session initiated'
    );

    return { success: true, sessionId: session.sessionId, expiresAt: session.expiresAt };
  });

  app.get<{ Params: { sessionId: string } }>('/api/pairing/:sessionId/status', async (req, reply) => {
    const session = storage.getPairingSession(req.params.sessionId);
    if (!session) {
      app.log.warn({ sessionId: req.params.sessionId }, 'Pairing status requested but session is missing or expired');
      return reply.status(404).send({ error: 'Pairing session not found or expired' });
    }
    if (session.response) {
      app.log.info({ sessionId: session.sessionId, deviceId: session.deviceB.deviceId }, 'Pairing response retrieved');
    }
    return {
      sessionId: session.sessionId,
      deviceB: session.deviceB,
      isAnswered: !!session.response,
      response: session.response || null
    };
  });

  app.post<{
    Params: { sessionId: string };
    Body: EncapsulatedVaultResponse;
  }>('/api/pairing/:sessionId/respond', async (req, reply) => {
    const success = storage.setPairingResponse(req.params.sessionId, req.body);
    if (!success) {
      app.log.warn({ sessionId: req.params.sessionId }, 'Pairing response rejected: session is missing or expired');
      return reply.status(404).send({ error: 'Pairing session not found or expired' });
    }
    app.log.info({ sessionId: req.params.sessionId }, 'Pairing response stored');
    broadcast('PAIRING_COMPLETED', { sessionId: req.params.sessionId });
    return { success: true };
  });

  // 3. Encrypted Vault Blind Storage
  app.post<{ Body: EncryptedPayload }>('/api/vault/sync', async (req, reply) => {
    const payload = req.body;
    if (!payload.ciphertext || !payload.nonce) {
      app.log.warn('Vault upload rejected: ciphertext or nonce is missing');
      return reply.status(400).send({ error: 'Invalid encrypted vault payload' });
    }
    storage.saveEncryptedVault(payload);
    app.log.info(
      { ciphertextBytes: Buffer.byteLength(payload.ciphertext), version: payload.version },
      'Encrypted vault uploaded'
    );
    broadcast('VAULT_SYNCED', { updatedAt: Date.now() });
    return { success: true, updatedAt: Date.now() };
  });

  app.get('/api/vault/sync', async (_req, reply) => {
    const vault = storage.getEncryptedVault();
    if (!vault) {
      app.log.warn('Vault download requested but no encrypted vault is stored');
      return reply.status(404).send({ error: 'No encrypted vault uploaded yet' });
    }
    app.log.info(
      { ciphertextBytes: Buffer.byteLength(vault.payload.ciphertext), updatedAt: vault.updatedAt },
      'Encrypted vault downloaded'
    );
    return vault;
  });

  // 4. CRDT State Sync (Multi-Device Delta)
  app.post<{ Body: EncryptedPayload }>('/api/crdt/sync', async (req, reply) => {
    if (!req.body.ciphertext || !req.body.nonce) {
      app.log.warn('CRDT sync upload rejected: ciphertext or nonce is missing');
      return reply.status(400).send({ error: 'Invalid encrypted CRDT payload' });
    }
    storage.saveCRDTState(req.body);
    app.log.info({ ciphertextBytes: Buffer.byteLength(req.body.ciphertext) }, 'Encrypted CRDT state uploaded');
    broadcast('CRDT_SYNCED', { updatedAt: Date.now() });
    return { success: true, updatedAt: Date.now() };
  });

  app.get('/api/crdt/sync', async (_req, reply) => {
    const state = storage.getCRDTState();
    if (!state) {
      app.log.info('Encrypted CRDT state requested but none is stored yet');
      return reply.status(404).send({ error: 'No CRDT state synced yet' });
    }
    app.log.info({ ciphertextBytes: Buffer.byteLength(state.ciphertext) }, 'Encrypted CRDT state downloaded');
    return { payload: state };
  });

  // 5. E2EE Item Sharing with ML-DSA-65 Signatures
  app.post<{
    Body: {
      senderDeviceId: string;
      senderDeviceName: string;
      recipientDeviceId: string;
      kemCiphertext: string;
      ephemeralX25519Pk: string;
      encryptedItemPayload: string;
      nonce: string;
      signature?: string;
    };
  }>('/api/share/send', async (req, reply) => {
    const body = req.body;
    if (!body.recipientDeviceId || !body.kemCiphertext || !body.encryptedItemPayload) {
      return reply.status(400).send({ error: 'Missing share payload parameters' });
    }
    const id = `share-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    storage.addSharedEnvelope({
      id,
      ...body,
      timestamp: Date.now()
    });
    broadcast('ITEM_SHARED', { recipientDeviceId: body.recipientDeviceId, shareId: id });
    return { success: true, shareId: id };
  });

  app.get<{ Params: { deviceId: string } }>('/api/share/inbox/:deviceId', async (req) => {
    const envelopes = storage.getSharedEnvelopesForDevice(req.params.deviceId);
    return { items: envelopes };
  });

  return app;
}

if (process.env.NODE_ENV !== 'test') {
  const server = createSyncServer();
  const PORT = Number(process.env.PORT) || 8080;
  server.listen({ port: PORT, host: '0.0.0.0' }, (err, address) => {
    if (err) {
      server.log.error(err);
      process.exit(1);
    }
    server.log.info({ address, port: PORT }, 'QuantumVaultSync zero-knowledge relay started');
    server.log.info('Post-quantum algorithms enabled: ML-KEM-768, ML-DSA-65, X25519');
    server.log.info('Real-time sync endpoint: /ws/sync; CRDT sync endpoint: /api/crdt/sync');
  });
}

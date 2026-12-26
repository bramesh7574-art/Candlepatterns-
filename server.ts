import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import multer from 'multer';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'chat-store.json');
const UPLOADS_DIR = path.resolve(__dirname, 'uploads');
const META_DIR = path.resolve(UPLOADS_DIR, 'meta');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(META_DIR, { recursive: true });

// Ephemeral signing secret for short-lived private media playback URLs
const SIGNING_SECRET =
  process.env.MEDIA_SIGNING_SECRET || crypto.randomBytes(32).toString('hex');

const MAX_FILE_BYTES = 25 * 1024 * 1024; // 25 MB
const ALLOWED_MIMES: Record<string, { ext: string; kind: 'image' | 'video' }> = {
  'image/jpeg': { ext: '.jpg', kind: 'image' },
  'image/png': { ext: '.png', kind: 'image' },
  'image/webp': { ext: '.webp', kind: 'image' },
  'image/gif': { ext: '.gif', kind: 'image' },
  'video/mp4': { ext: '.mp4', kind: 'video' },
  'video/webm': { ext: '.webm', kind: 'video' },
  'video/quicktime': { ext: '.mov', kind: 'video' },
};

const UUID_REGEX = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/;
const HANDLE_REGEX = /^[a-zA-Z0-9._-]+$/;
const ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

const DEFAULT_CHANNELS = [
  {
    id: 'beginners-lounge',
    name: 'Beginners Lounge',
    topic: 'Daily questions on order types, candlestick basics, and step-by-step progress.',
  },
  {
    id: 'chart-reviews',
    name: 'Chart Reviews',
    topic: 'Share screenshot photos and short walkthrough videos for peer feedback.',
  },
  {
    id: 'risk-journal',
    name: 'Risk & Journal',
    topic: 'Post position sizing checks, paper-trade recaps, and lessons learned.',
  },
];

interface MediaMeta {
  id: string;
  ownerId: string;
  mime: string;
  ext: string;
  kind: 'image' | 'video';
  size: number;
  originalName: string;
  expiresAtMs: number;
  createdAtMs: number;
}

interface StoredMessage {
  id: string;
  roomKind: 'channel' | 'direct';
  roomId: string;
  senderId: string;
  senderHandle: string;
  senderColor: string;
  text: string;
  mediaType: 'none' | 'image' | 'video';
  mediaId: string;
  mediaMime: string;
  mediaName: string;
  mediaSize: number;
  expiresAtMs: number;
  tradingViewSymbol: string;
  createdAtMs: number;
}

interface StoredDirectChat {
  id: string;
  participantIds: string[];
  participantHandles: string[];
  createdAtMs: number;
  updatedAtMs: number;
}

interface StoredMember {
  id: string;
  handle: string;
  avatarColor: string;
  updatedAtMs: number;
}

interface ChatStore {
  members: Record<string, StoredMember>; // clientId -> member
  handles: Record<string, string>; // lowercase handle -> clientId
  channelMembers: Record<string, string[]>; // channelId -> clientId[]
  directChats: Record<string, StoredDirectChat>;
  messages: StoredMessage[];
}

function loadStore(): ChatStore {
  const empty: ChatStore = {
    members: {},
    handles: {},
    channelMembers: {
      'beginners-lounge': [],
      'chart-reviews': [],
      'risk-journal': [],
    },
    directChats: {},
    messages: [],
  };
  if (!fs.existsSync(STORE_PATH)) return empty;
  try {
    const parsed = JSON.parse(fs.readFileSync(STORE_PATH, 'utf-8')) as Partial<ChatStore>;
    return {
      members: parsed.members || {},
      handles: parsed.handles || {},
      channelMembers: parsed.channelMembers || empty.channelMembers,
      directChats: parsed.directChats || {},
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
    };
  } catch {
    return empty;
  }
}

let chatStore: ChatStore = loadStore();

function saveStore() {
  try {
    // Keep messages bounded to latest 500
    if (chatStore.messages.length > 500) {
      chatStore.messages = chatStore.messages.slice(-500);
    }
    fs.writeFileSync(STORE_PATH, JSON.stringify(chatStore));
  } catch (err) {
    console.error('Failed to persist chat store:', err);
  }
}

function deriveClientId(req: express.Request): string | null {
  const raw = req.headers['x-client-token'];
  const token = typeof raw === 'string' ? raw.trim() : '';
  if (token.length < 16 || token.length > 200) return null;
  return crypto.createHash('sha256').update(token).digest('hex').slice(0, 32);
}

function sanitizeHandle(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 32);
}

function sanitizeColor(raw: unknown): string {
  if (typeof raw === 'string' && COLOR_REGEX.test(raw)) return raw;
  return '#0F766E';
}

function signMediaAccess(id: string, exp: number): string {
  return crypto
    .createHmac('sha256', SIGNING_SECRET)
    .update(`${id}:${exp}`)
    .digest('hex');
}

function verifyMediaSignature(id: string, exp: number, sig: string): boolean {
  if (!Number.isFinite(exp) || Date.now() > exp) return false;
  if (!sig || typeof sig !== 'string' || sig.length !== 64) return false;
  const expected = signMediaAccess(id, exp);
  return crypto.timingSafeEqual(Buffer.from(expected, 'hex'), Buffer.from(sig, 'hex'));
}

function readMeta(id: string): MediaMeta | null {
  if (!UUID_REGEX.test(id)) return null;
  const metaFile = path.join(META_DIR, `${id}.json`);
  if (!fs.existsSync(metaFile)) return null;
  try {
    return JSON.parse(fs.readFileSync(metaFile, 'utf-8')) as MediaMeta;
  } catch {
    return null;
  }
}

function removeMedia(id: string, meta?: MediaMeta | null) {
  if (!UUID_REGEX.test(id)) return;
  const m = meta ?? readMeta(id);
  if (m) {
    const filePath = path.join(UPLOADS_DIR, `${id}${m.ext}`);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  }
  const metaPath = path.join(META_DIR, `${id}.json`);
  if (fs.existsSync(metaPath)) fs.unlinkSync(metaPath);
}

function pruneExpiredMedia() {
  try {
    const now = Date.now();
    const files = fs.readdirSync(META_DIR);
    for (const file of files) {
      if (!file.endsWith('.json')) continue;
      const id = file.slice(0, -5);
      const meta = readMeta(id);
      if (meta && meta.expiresAtMs > 0 && now > meta.expiresAtMs) {
        removeMedia(id, meta);
      }
    }
  } catch {
    // non-fatal cleanup
  }
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const spec = ALLOWED_MIMES[file.mimetype];
    const id = crypto.randomUUID();
    cb(null, `${id}${spec ? spec.ext : '.bin'}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_BYTES, files: 1 },
  fileFilter: (_req, file, cb) => {
    if (!ALLOWED_MIMES[file.mimetype]) {
      cb(new Error('Unsupported file type. Upload JPEG, PNG, WebP, GIF, MP4, WebM, or MOV.'));
      return;
    }
    cb(null, true);
  },
});

function sanitizeDisplayName(raw: string): string {
  return raw.replace(/[\r\n\t<>"]/g, '').trim().slice(0, 120) || 'chart-attachment';
}

function ensureMember(clientId: string, preferredHandle?: unknown, preferredColor?: unknown): StoredMember {
  const existing = chatStore.members[clientId];
  if (existing) return existing;

  let candidate = sanitizeHandle(preferredHandle);
  if (candidate.length < 2 || !HANDLE_REGEX.test(candidate)) {
    candidate = `trader_${clientId.slice(0, 5)}`;
  }
  const lower = candidate.toLowerCase();
  if (chatStore.handles[lower] && chatStore.handles[lower] !== clientId) {
    candidate = `${candidate.slice(0, 24)}_${clientId.slice(0, 4)}`;
  }

  const member: StoredMember = {
    id: clientId,
    handle: candidate,
    avatarColor: sanitizeColor(preferredColor),
    updatedAtMs: Date.now(),
  };
  chatStore.members[clientId] = member;
  chatStore.handles[candidate.toLowerCase()] = clientId;
  saveStore();
  return member;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // --- Login-free privacy-first chat endpoints (zero email, zero phone, zero password) ---

  app.post('/api/chat/session', (req, res) => {
    const clientId = deriveClientId(req);
    if (!clientId) {
      res.status(400).json({ error: 'Valid client session token required.' });
      return;
    }
    const member = ensureMember(clientId, req.body?.handle, req.body?.avatarColor);
    const joinedChannels = DEFAULT_CHANNELS.filter((c) =>
      (chatStore.channelMembers[c.id] || []).includes(clientId),
    ).map((c) => c.id);

    const directChats = Object.values(chatStore.directChats)
      .filter((dc) => dc.participantIds.includes(clientId))
      .sort((a, b) => b.updatedAtMs - a.updatedAtMs);

    res.json({
      clientId,
      member,
      channels: DEFAULT_CHANNELS,
      joinedChannels,
      directChats,
    });
  });

  app.post('/api/chat/handle', (req, res) => {
    const clientId = deriveClientId(req);
    if (!clientId) {
      res.status(400).json({ error: 'Session required.' });
      return;
    }
    const current = ensureMember(clientId);
    const nextHandle = sanitizeHandle(req.body?.handle);
    if (nextHandle.length < 2 || !HANDLE_REGEX.test(nextHandle)) {
      res.status(400).json({ error: 'Use 2–32 letters, numbers, dots, dashes, or underscores.' });
      return;
    }

    const oldLower = current.handle.toLowerCase();
    const newLower = nextHandle.toLowerCase();
    if (newLower !== oldLower && chatStore.handles[newLower] && chatStore.handles[newLower] !== clientId) {
      res.status(409).json({ error: 'That handle is already taken. Try another.' });
      return;
    }

    if (oldLower !== newLower) {
      delete chatStore.handles[oldLower];
    }
    chatStore.handles[newLower] = clientId;
    current.handle = nextHandle;
    current.updatedAtMs = Date.now();
    chatStore.members[clientId] = current;

    // Keep direct chat display handles in sync
    for (const dc of Object.values(chatStore.directChats)) {
      const idx = dc.participantIds.indexOf(clientId);
      if (idx >= 0) {
        dc.participantHandles[idx] = nextHandle;
      }
    }
    saveStore();
    res.json({ member: current });
  });

  app.post('/api/chat/channels/:channelId/join', (req, res) => {
    const clientId = deriveClientId(req);
    if (!clientId) {
      res.status(400).json({ error: 'Session required.' });
      return;
    }
    const channelId = req.params.channelId;
    if (!DEFAULT_CHANNELS.some((c) => c.id === channelId)) {
      res.status(404).json({ error: 'Study room not found.' });
      return;
    }
    ensureMember(clientId, req.body?.handle, req.body?.avatarColor);
    const list = chatStore.channelMembers[channelId] || [];
    if (!list.includes(clientId)) {
      list.push(clientId);
      chatStore.channelMembers[channelId] = list;
      saveStore();
    }
    res.json({ joined: true, channelId });
  });

  app.post('/api/chat/direct', (req, res) => {
    const clientId = deriveClientId(req);
    if (!clientId) {
      res.status(400).json({ error: 'Session required.' });
      return;
    }
    const me = ensureMember(clientId);
    const peerHandle = sanitizeHandle(req.body?.handle).toLowerCase();
    if (peerHandle.length < 2 || !HANDLE_REGEX.test(peerHandle)) {
      res.status(400).json({ error: 'Enter a valid trader handle (2–32 characters).' });
      return;
    }
    const peerId = chatStore.handles[peerHandle];
    if (!peerId || !chatStore.members[peerId]) {
      res.status(404).json({ error: `No trader found with handle "${peerHandle}".` });
      return;
    }
    if (peerId === clientId) {
      res.status(400).json({ error: 'Enter a different trader handle to start a private chat.' });
      return;
    }
    const peer = chatStore.members[peerId];
    const sorted = [clientId, peerId].sort();
    const chatId = `${sorted[0].slice(0, 12)}_${sorted[1].slice(0, 12)}`;
    let dc = chatStore.directChats[chatId];
    if (!dc) {
      dc = {
        id: chatId,
        participantIds: sorted,
        participantHandles: sorted[0] === clientId ? [me.handle, peer.handle] : [peer.handle, me.handle],
        createdAtMs: Date.now(),
        updatedAtMs: Date.now(),
      };
      chatStore.directChats[chatId] = dc;
      saveStore();
    }
    res.json({ directChat: dc });
  });

  app.get('/api/chat/rooms/:roomKind/:roomId/messages', (req, res) => {
    const clientId = deriveClientId(req);
    if (!clientId) {
      res.status(401).json({ error: 'Session required.' });
      return;
    }
    const roomKind = req.params.roomKind === 'direct' ? 'direct' : 'channel';
    const roomId = req.params.roomId;
    if (!ID_REGEX.test(roomId)) {
      res.status(400).json({ error: 'Invalid room ID.' });
      return;
    }

    if (roomKind === 'channel') {
      const members = chatStore.channelMembers[roomId] || [];
      if (!members.includes(clientId)) {
        res.status(403).json({ error: 'Join this room first to view messages.' });
        return;
      }
    } else {
      const dc = chatStore.directChats[roomId];
      if (!dc || !dc.participantIds.includes(clientId)) {
        res.status(403).json({ error: 'Access denied to this direct chat.' });
        return;
      }
    }

    const rows = chatStore.messages
      .filter((m) => m.roomKind === roomKind && m.roomId === roomId)
      .slice(-80);
    res.json({ messages: rows });
  });

  app.post('/api/chat/rooms/:roomKind/:roomId/messages', (req, res) => {
    const clientId = deriveClientId(req);
    if (!clientId) {
      res.status(401).json({ error: 'Session required.' });
      return;
    }
    const roomKind = req.params.roomKind === 'direct' ? 'direct' : 'channel';
    const roomId = req.params.roomId;
    if (!ID_REGEX.test(roomId)) {
      res.status(400).json({ error: 'Invalid room ID.' });
      return;
    }

    const me = ensureMember(clientId);

    if (roomKind === 'channel') {
      const members = chatStore.channelMembers[roomId] || [];
      if (!members.includes(clientId)) {
        res.status(403).json({ error: 'Join this room before posting.' });
        return;
      }
    } else {
      const dc = chatStore.directChats[roomId];
      if (!dc || !dc.participantIds.includes(clientId)) {
        res.status(403).json({ error: 'Access denied to this direct chat.' });
        return;
      }
      dc.updatedAtMs = Date.now();
    }

    const text = typeof req.body?.text === 'string' ? req.body.text.trim().slice(0, 2000) : '';
    const mediaType: 'none' | 'image' | 'video' =
      req.body?.mediaType === 'image' || req.body?.mediaType === 'video'
        ? req.body.mediaType
        : 'none';
    const mediaId = typeof req.body?.mediaId === 'string' ? req.body.mediaId.trim() : '';

    if (!text && mediaType === 'none') {
      res.status(400).json({ error: 'Message text or media attachment is required.' });
      return;
    }

    let mediaMime = '';
    let mediaName = '';
    let mediaSize = 0;
    let expiresAtMs = 0;

    if (mediaType !== 'none') {
      const meta = readMeta(mediaId);
      if (!meta || meta.ownerId !== clientId) {
        res.status(400).json({ error: 'Invalid or unauthorized media reference.' });
        return;
      }
      mediaMime = meta.mime;
      mediaName = meta.originalName;
      mediaSize = meta.size;
      expiresAtMs = meta.expiresAtMs;
    }

    const tradingViewSymbol =
      typeof req.body?.tradingViewSymbol === 'string'
        ? req.body.tradingViewSymbol.trim().toUpperCase().slice(0, 40)
        : '';

    const message: StoredMessage = {
      id: crypto.randomUUID(),
      roomKind,
      roomId,
      senderId: clientId,
      senderHandle: me.handle,
      senderColor: me.avatarColor,
      text,
      mediaType,
      mediaId: mediaType === 'none' ? '' : mediaId,
      mediaMime,
      mediaName,
      mediaSize,
      expiresAtMs,
      tradingViewSymbol,
      createdAtMs: Date.now(),
    };

    chatStore.messages.push(message);
    saveStore();
    res.status(201).json({ message });
  });

  app.delete('/api/chat/messages/:messageId', (req, res) => {
    const clientId = deriveClientId(req);
    if (!clientId) {
      res.status(401).json({ error: 'Session required.' });
      return;
    }
    const idx = chatStore.messages.findIndex((m) => m.id === req.params.messageId);
    if (idx === -1) {
      res.status(404).json({ error: 'Message not found.' });
      return;
    }
    const msg = chatStore.messages[idx];
    if (msg.senderId !== clientId) {
      res.status(403).json({ error: 'Only the sender can delete this message.' });
      return;
    }
    chatStore.messages.splice(idx, 1);
    if (msg.mediaType !== 'none' && msg.mediaId) {
      removeMedia(msg.mediaId);
    }
    saveStore();
    res.json({ deleted: true });
  });

  // --- Privacy-first media upload & short-lived signed range streaming ---

  app.post('/api/media/upload', (req, res) => {
    const clientId = deriveClientId(req);
    if (!clientId) {
      res.status(401).json({ error: 'Session required.' });
      return;
    }

    upload.single('file')(req, res, (err) => {
      if (err) {
        const message = err instanceof Error ? err.message : 'Upload failed.';
        res.status(400).json({ error: message });
        return;
      }
      const file = req.file;
      if (!file) {
        res.status(400).json({ error: 'No media file provided.' });
        return;
      }

      const spec = ALLOWED_MIMES[file.mimetype];
      if (!spec) {
        if (fs.existsSync(file.path)) fs.unlinkSync(file.path);
        res.status(400).json({ error: 'Unsupported media format.' });
        return;
      }

      const id = path.basename(file.filename, spec.ext);
      const rawHours = Number(req.body?.expiresInHours ?? 24);
      const boundedHours = Number.isFinite(rawHours) ? Math.min(Math.max(rawHours, 0), 168) : 24;
      const now = Date.now();
      const expiresAtMs = boundedHours > 0 ? now + boundedHours * 60 * 60 * 1000 : 0;

      const meta: MediaMeta = {
        id,
        ownerId: clientId,
        mime: file.mimetype,
        ext: spec.ext,
        kind: spec.kind,
        size: file.size,
        originalName: sanitizeDisplayName(file.originalname),
        expiresAtMs,
        createdAtMs: now,
      };

      fs.writeFileSync(path.join(META_DIR, `${id}.json`), JSON.stringify(meta));
      pruneExpiredMedia();

      res.status(201).json({
        mediaId: id,
        mediaType: meta.kind,
        mediaMime: meta.mime,
        mediaName: meta.originalName,
        mediaSize: meta.size,
        expiresAtMs: meta.expiresAtMs,
      });
    });
  });

  app.post('/api/media/:id/token', (req, res) => {
    const clientId = deriveClientId(req);
    if (!clientId) {
      res.status(401).json({ error: 'Session required.' });
      return;
    }
    const id = req.params.id;
    const meta = readMeta(id);
    if (!meta) {
      res.status(404).json({ error: 'Media not found or expired.' });
      return;
    }
    if (meta.expiresAtMs > 0 && Date.now() > meta.expiresAtMs) {
      removeMedia(id, meta);
      res.status(410).json({ error: 'This media item has expired.' });
      return;
    }
    const exp = Date.now() + 15 * 60 * 1000;
    const sig = signMediaAccess(id, exp);
    res.json({ url: `/api/media/${id}?exp=${exp}&sig=${sig}`, expiresAt: exp });
  });

  app.get('/api/media/:id', (req, res) => {
    const id = req.params.id;
    if (!UUID_REGEX.test(id)) {
      res.status(400).json({ error: 'Invalid media identifier.' });
      return;
    }

    const exp = Number(req.query.exp);
    const sig = typeof req.query.sig === 'string' ? req.query.sig : '';
    const clientId = deriveClientId(req);
    const authorized = verifyMediaSignature(id, exp, sig) || Boolean(clientId);
    if (!authorized) {
      res.status(401).json({ error: 'Unauthorized media access.' });
      return;
    }

    const meta = readMeta(id);
    if (!meta) {
      res.status(404).json({ error: 'Media not found.' });
      return;
    }
    if (meta.expiresAtMs > 0 && Date.now() > meta.expiresAtMs) {
      removeMedia(id, meta);
      res.status(410).json({ error: 'Media expired.' });
      return;
    }

    const filePath = path.join(UPLOADS_DIR, `${id}${meta.ext}`);
    if (!fs.existsSync(filePath)) {
      res.status(404).json({ error: 'Media file missing.' });
      return;
    }

    const stat = fs.statSync(filePath);
    res.setHeader('Content-Type', meta.mime);
    res.setHeader('Cache-Control', 'private, max-age=300');
    res.setHeader('Accept-Ranges', 'bytes');

    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
      if (Number.isNaN(start) || start >= stat.size || end >= stat.size || start > end) {
        res.status(416).setHeader('Content-Range', `bytes */${stat.size}`).end();
        return;
      }
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
      res.setHeader('Content-Length', String(end - start + 1));
      fs.createReadStream(filePath, { start, end }).pipe(res);
      return;
    }

    res.setHeader('Content-Length', String(stat.size));
    fs.createReadStream(filePath).pipe(res);
  });

  app.delete('/api/media/:id', (req, res) => {
    const clientId = deriveClientId(req);
    if (!clientId) {
      res.status(401).json({ error: 'Session required.' });
      return;
    }
    const id = req.params.id;
    const meta = readMeta(id);
    if (!meta) {
      res.status(404).json({ error: 'Media not found.' });
      return;
    }
    if (meta.ownerId !== clientId) {
      res.status(403).json({ error: 'Only the uploader can remove this media.' });
      return;
    }
    removeMedia(id, meta);
    res.json({ deleted: true });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`CandlePath server running on http://localhost:${port}`);
  });
}

startServer().catch((err) => {
  console.error('Server failed to start:', err);
  process.exit(1);
});

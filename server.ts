import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const CHALLENGE_SECRET = process.env.CHALLENGE_SECRET || crypto.randomBytes(32).toString('hex');

const DATA_DIR = path.resolve(__dirname, 'server', 'data');
const UPLOADS_DIR = path.resolve(__dirname, 'server', 'uploads');
const NEWS_FILE = path.resolve(DATA_DIR, 'news.json');
const INQUIRIES_FILE = path.resolve(DATA_DIR, 'inquiries.json');
const PIROJPUR_FILE = path.resolve(DATA_DIR, 'pirojpur-board.json');
const ADMIN_FILE = path.resolve(DATA_DIR, 'admin.json');

const SIX_MONTHS_MS = 180 * 24 * 60 * 60 * 1000;
const MIN_HUMAN_SOLVE_MS = 3500;
const MAX_CHALLENGE_AGE_MS = 30 * 60 * 1000;
const MAX_FILE_BYTES = 4 * 1024 * 1024;

interface NewsItem {
  id: string;
  titleEn: string;
  titleBn: string;
  summaryEn: string;
  summaryBn: string;
  tag: string;
  keywords: string[];
  publishedAt: string;
  featured: boolean;
  linkUrl?: string;
}

interface StoredInquiry {
  id: string;
  formType: string;
  service: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  message: string;
  privacyAccepted: boolean;
  attachmentName: string | null;
  attachmentSavedAs: string | null;
  attachmentSize: number | null;
  createdAt: string;
  expiresAt: string;
  approvedTestimonial?: boolean;
  roleTitle?: string;
}

interface PirojpurPost {
  id: string;
  boardType: 'lost-found' | 'rent-anything' | 'happy-post' | 'advice-complain';
  category: string;
  title: string;
  authorName: string;
  area: string;
  priceOrReward: string;
  summary: string;
  imageSavedAs: string | null;
  createdAt: string;
  expiresAt: string;
}

interface AdminCredential {
  salt: string;
  hash: string;
  createdAt: string;
}

interface ChallengeRecord {
  id: string;
  issuedAt: number;
  leftNum: number;
  rightNum: number;
  expectedAnswer: number;
}

const usedChallengeNonces = new Map<string, number>();
const rateLimitBuckets = new Map<string, number[]>();

function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function readJsonFile<T>(filePath: string, fallback: T): T {
  if (!fs.existsSync(filePath)) {
    return fallback;
  }
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw) as T;
}

function writeJsonFile(filePath: string, data: unknown): void {
  const tmpPath = `${filePath}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, filePath);
}

const DEFAULT_NEWS: NewsItem[] = [
  {
    id: 'news-healthtech-rlhf-2026',
    titleEn: 'Private Clinical LLM & RLHF Annotation Pipelines Now Active for Healthcare Brands',
    titleBn: 'হেলথকেয়ার ব্র্যান্ডের জন্য প্রাইভেট ক্লিনিকাল LLM এবং RLHF অ্যানোটেশন পাইপলাইন চালু',
    summaryEn:
      'EK’s info & Tech deploys air-gapped open-source LLMs with strict 6-month confidential data retention, combining medical RLHF and AEO visibility.',
    summaryBn:
      'সর্বোচ্চ ৬ মাসের ডেটা গোপনীয়তা নীতিসহ ক্লিনিকাল ডেটা লেবেলিং, লোকাল LLM এবং মেডিকেল AEO সেবা এখন সরাসরি উপলব্ধ।',
    tag: 'Health-Tech AI',
    keywords: ['RLHF', 'Local LLM', 'Clinical Data', 'AEO', 'Privacy'],
    publishedAt: '2026-12-10',
    featured: true,
  },
  {
    id: 'news-pirojpur-venture-hub',
    titleEn: 'Pirojurian Initiative: Dedicated Digital Automation & Brand Blueprint Desk for Pirojpur 8500',
    titleBn: 'পিরোজপুরিয়ান উদ্যোগ: পিরোজপুর ৮৫০০ ও স্থানীয় উদ্যোক্তাদের জন্য বিশেষ ডিজিটাল ও অটোমেশন হাব',
    summaryEn:
      'Businesses, clinics, boutiques, and creators can now launch automated Facebook/WhatsApp order systems and VA workflows via pirojpur.com/pirojpur.',
    summaryBn:
      'রেস্টুরেন্ট, ক্লিনিক, বুটিক ও কনটেন্ট ক্রিয়েটররা এখন pirojpur.com/pirojpur পোর্টাল থেকে অটো-রিপ্লাই ও VA সাপোর্ট শুরু করতে পারবেন।',
    tag: 'Pirojurian Hub',
    keywords: ['Pirojpur 8500', 'WhatsApp Order', 'Facebook Auto-Reply', 'SME'],
    publishedAt: '2026-12-06',
    featured: true,
  },
  {
    id: 'news-n8n-ga4-gtm-2026',
    titleEn: 'Custom n8n Webhook Pipelines + GA4 & GTM Server-Side Attribution for Fixed 6-Month Contracts',
    titleBn: '৬ মাসের ফিক্সড-টার্ম চুক্তিতে কাস্টম n8n ওয়ার্কফ্লো ও GA4 + GTM ডেটা পাইপলাইন',
    summaryEn:
      'Bridge OpenAI/Claude classification, CRM lead scoring, and Answer Engine Optimization (AEO) with verified JavaScript/JSON nodes.',
    summaryBn:
      'OpenAI/Claude ইন্টিগ্রেশন, CRM লিড ট্র্যাকিং এবং গুগল অ্যানালিটিক্স-GTM সেটআপ এখন নির্দিষ্ট মেয়াদী চুক্তিতে।',
    tag: 'Automation & SEO',
    keywords: ['n8n', 'GA4', 'GTM', 'AEO', 'Claude', 'OpenAI'],
    publishedAt: '2026-12-01',
    featured: false,
  },
];

const DEFAULT_PIROJPUR_POSTS: PirojpurPost[] = [
  {
    id: 'prj-happy-01',
    boardType: 'happy-post',
    category: 'Community Achievement',
    title: 'Organized Free Eye Checkup & Reading Glasses Distribution for 120 Seniors in Pirojpur Sadar',
    authorName: 'Rashedul Karim',
    area: 'Pirojpur Sadar 8500',
    priceOrReward: '120 Families Helped',
    summary:
      'Together with local youth volunteers, we completed a full-day non-profit eye screening camp and distributed 120 prescription glasses.',
    imageSavedAs: null,
    createdAt: '2026-12-08',
    expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'prj-lost-01',
    boardType: 'lost-found',
    category: 'Found Item',
    title: 'Found Black Leather Document Folder Near Pirojpur Launch Ghat',
    authorName: 'Tariqul Islam',
    area: 'Launch Ghat Road, Pirojpur',
    priceOrReward: 'Verify ID to Collect',
    summary:
      'Found a sealed document folder containing university certificates near the riverside terminal at 4:30 PM. Reach out via the inquiry desk with your ID details.',
    imageSavedAs: null,
    createdAt: '2026-12-11',
    expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'prj-rent-01',
    boardType: 'rent-anything',
    category: 'Offer to Rent: Camera / Studio / Event Gear',
    title: '4K Mirrorless Camera + Wireless Mic Kit Available for Daily Event Rental',
    authorName: 'Mahfuz Studio',
    area: 'Post Office Moor, Pirojpur 8500',
    priceOrReward: '৳1,500 / day',
    summary:
      'Clean creator kit with tripod, 2 batteries, and dual wireless lapel microphones for weddings, documentaries, or YouTube shoots.',
    imageSavedAs: null,
    createdAt: '2026-12-12',
    expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'prj-advice-01',
    boardType: 'advice-complain',
    category: 'Constructive Community Advice',
    title: 'Install Solar Street Lights Along Hospital Road Pedestrian Crossing',
    authorName: 'Kamrul Hasan',
    area: 'Sadar Hospital Road, Pirojpur',
    priceOrReward: 'Community Advice',
    summary:
      'Evening visibility near the main clinic turn drops sharply after 7 PM. Adding two solar LED poles would improve pedestrian safety.',
    imageSavedAs: null,
    createdAt: '2026-12-13',
    expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

function initDataFiles(): void {
  ensureDirectories();
  if (!fs.existsSync(NEWS_FILE)) {
    writeJsonFile(NEWS_FILE, DEFAULT_NEWS);
  }
  if (!fs.existsSync(INQUIRIES_FILE)) {
    writeJsonFile(INQUIRIES_FILE, []);
  }
  if (!fs.existsSync(PIROJPUR_FILE)) {
    writeJsonFile(PIROJPUR_FILE, DEFAULT_PIROJPUR_POSTS);
  }
}

function purgeExpiredInquiries(): void {
  const now = Date.now();
  const inquiries = readJsonFile<StoredInquiry[]>(INQUIRIES_FILE, []);
  const retained: StoredInquiry[] = [];
  let removedAny = false;

  for (const item of inquiries) {
    const expiryTime = Date.parse(item.expiresAt);
    if (Number.isFinite(expiryTime) && expiryTime <= now) {
      removedAny = true;
      if (item.attachmentSavedAs) {
        const candidate = path.resolve(UPLOADS_DIR, item.attachmentSavedAs);
        if (candidate.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(candidate)) {
          try {
            fs.unlinkSync(candidate);
          } catch {
            // ignore unlink race
          }
        }
      }
    } else {
      retained.push(item);
    }
  }

  if (removedAny) {
    writeJsonFile(INQUIRIES_FILE, retained);
  }

  const posts = readJsonFile<PirojpurPost[]>(PIROJPUR_FILE, DEFAULT_PIROJPUR_POSTS);
  const activePosts: PirojpurPost[] = [];
  let removedPost = false;
  for (const post of posts) {
    const expiryTime = Date.parse(post.expiresAt);
    if (Number.isFinite(expiryTime) && expiryTime <= now) {
      removedPost = true;
      if (post.imageSavedAs) {
        const candidate = path.resolve(UPLOADS_DIR, post.imageSavedAs);
        if (candidate.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(candidate)) {
          try {
            fs.unlinkSync(candidate);
          } catch {
            // ignore unlink race
          }
        }
      }
    } else {
      activePosts.push(post);
    }
  }
  if (removedPost) {
    writeJsonFile(PIROJPUR_FILE, activePosts);
  }
}

const POLITICAL_PATTERN =
  /\b(politic|politics|political|election|vote|voter|ballot|parliament|minister|mp\s+candidate|party\s+rally|campaign\s+speech|hartal|protest\s+march|regime|opposition\s+party)\b|রাজনীতি|রাজনৈতিক|নির্বাচন|ভোট|সংসদ|দলীয়|হরতাল|মিছিল|প্রার্থী/i;

function containsPoliticalContent(...fields: string[]): boolean {
  return fields.some((f) => POLITICAL_PATTERN.test(f));
}

function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') {
    return '';
  }
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function isRateLimited(ip: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const prev = rateLimitBuckets.get(ip) ?? [];
  const active = prev.filter((ts) => now - ts < windowMs);
  if (active.length >= limit) {
    rateLimitBuckets.set(ip, active);
    return true;
  }
  active.push(now);
  rateLimitBuckets.set(ip, active);
  return false;
}

function signPayload(payloadB64: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
}

function timingSafeEqualsStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function createChallengeToken(): { token: string; challenge: { leftNum: number; rightNum: number; issuedAt: number } } {
  const leftNum = crypto.randomInt(11, 49);
  const rightNum = crypto.randomInt(3, 19);
  const issuedAt = Date.now();
  const record: ChallengeRecord = {
    id: crypto.randomUUID(),
    issuedAt,
    leftNum,
    rightNum,
    expectedAnswer: leftNum + rightNum,
  };
  const payloadB64 = Buffer.from(JSON.stringify(record), 'utf8').toString('base64url');
  const sig = signPayload(payloadB64, CHALLENGE_SECRET);
  return {
    token: `${payloadB64}.${sig}`,
    challenge: { leftNum, rightNum, issuedAt },
  };
}

function verifyChallengeToken(token: string): ChallengeRecord | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [payloadB64, sig] = parts;
  const expectedSig = signPayload(payloadB64, CHALLENGE_SECRET);
  if (!timingSafeEqualsStr(sig, expectedSig)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as ChallengeRecord;
    if (!parsed || typeof parsed.id !== 'string' || typeof parsed.issuedAt !== 'number') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function createAdminToken(): string {
  const payload = {
    role: 'admin',
    iat: Date.now(),
    exp: Date.now() + 4 * 60 * 60 * 1000,
    jti: crypto.randomUUID(),
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(payloadB64, SESSION_SECRET);
  return `${payloadB64}.${sig}`;
}

function verifyAdminToken(authHeader: string | undefined): boolean {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return false;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 2) {
    return false;
  }
  const [payloadB64, sig] = parts;
  const expectedSig = signPayload(payloadB64, SESSION_SECRET);
  if (!timingSafeEqualsStr(sig, expectedSig)) {
    return false;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function hashPasscode(passcode: string, saltHex: string): string {
  return crypto.scryptSync(passcode, saltHex, 64).toString('hex');
}

function getAdminMode(): 'env' | 'claimed' | 'unclaimed' {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass && envPass.length > 0) {
    return 'env';
  }
  const saved = readJsonFile<AdminCredential | null>(ADMIN_FILE, null);
  if (saved && saved.salt && saved.hash) {
    return 'claimed';
  }
  return 'unclaimed';
}

function verifyAdminPasscode(inputPasscode: string): boolean {
  const envPass = process.env.ADMIN_PASSCODE?.trim();
  if (envPass && envPass.length > 0) {
    return timingSafeEqualsStr(inputPasscode, envPass);
  }
  const saved = readJsonFile<AdminCredential | null>(ADMIN_FILE, null);
  if (!saved || !saved.salt || !saved.hash) {
    return false;
  }
  const derived = hashPasscode(inputPasscode, saved.salt);
  return timingSafeEqualsStr(derived, saved.hash);
}

function validateMagicBytes(ext: string, buf: Buffer): boolean {
  if (buf.length < 4) {
    return false;
  }
  if (ext === '.pdf') {
    return buf.subarray(0, 5).toString('ascii') === '%PDF-';
  }
  if (ext === '.jpg' || ext === '.jpeg') {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (ext === '.png') {
    return (
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    );
  }
  if (ext === '.doc') {
    return buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0;
  }
  if (ext === '.docx') {
    return buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04;
  }
  return false;
}

const ALLOWED_EXTENSIONS = new Set(['.doc', '.docx', '.jpeg', '.jpg', '.png', '.pdf']);
const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/jpeg',
  'image/png',
]);

async function startServer(): Promise<void> {
  initDataFiles();
  purgeExpiredInquiries();

  const sweepTimer = setInterval(purgeExpiredInquiries, 60 * 60 * 1000);
  sweepTimer.unref();

  const app = express();
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    next();
  });

  app.use(express.json({ limit: '7mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, retentionDays: 180 });
  });

  app.get('/api/challenge', (req, res) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(`chal:${ip}`, 40, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many verification requests. Please wait a moment.' });
      return;
    }
    const now = Date.now();
    for (const [nonce, ts] of usedChallengeNonces.entries()) {
      if (now - ts > MAX_CHALLENGE_AGE_MS) {
        usedChallengeNonces.delete(nonce);
      }
    }
    res.json(createChallengeToken());
  });

  app.get('/api/news', (_req, res) => {
    const items = readJsonFile<NewsItem[]>(NEWS_FILE, DEFAULT_NEWS);
    items.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0) || b.publishedAt.localeCompare(a.publishedAt));
    res.json({ items });
  });

  app.get('/api/admin/status', (req, res) => {
    const mode = getAdminMode();
    const authenticated = verifyAdminToken(req.headers.authorization);
    res.json({ mode, authenticated });
  });

  app.post('/api/admin/claim', (req, res) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(`claim:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many attempts. Try again later.' });
      return;
    }
    if (process.env.NODE_ENV === 'production') {
      res.status(403).json({ error: 'First-time admin claiming is disabled in production. Configure ADMIN_PASSCODE.' });
      return;
    }
    if (getAdminMode() !== 'unclaimed') {
      res.status(409).json({ error: 'Admin passcode is already configured.' });
      return;
    }
    const passcode = sanitizeText(req.body?.passcode, 128);
    if (passcode.length < 8) {
      res.status(400).json({ error: 'Passcode must be at least 8 characters.' });
      return;
    }
    const salt = crypto.randomBytes(16).toString('hex');
    const hash = hashPasscode(passcode, salt);
    const cred: AdminCredential = {
      salt,
      hash,
      createdAt: new Date().toISOString(),
    };
    writeJsonFile(ADMIN_FILE, cred);
    const token = createAdminToken();
    res.status(201).json({ token, mode: 'claimed' });
  });

  app.post('/api/admin/login', (req, res) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(`login:${ip}`, 12, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Too many login attempts. Please wait 15 minutes.' });
      return;
    }
    const mode = getAdminMode();
    if (mode === 'unclaimed') {
      res.status(400).json({ error: 'Admin passcode has not been claimed yet.' });
      return;
    }
    const passcode = sanitizeText(req.body?.passcode, 128);
    if (!passcode || !verifyAdminPasscode(passcode)) {
      res.status(401).json({ error: 'Invalid admin passcode.' });
      return;
    }
    const token = createAdminToken();
    res.json({ token, mode });
  });

  app.post('/api/news', (req, res) => {
    if (!verifyAdminToken(req.headers.authorization)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const titleEn = sanitizeText(req.body?.titleEn, 180);
    const titleBn = sanitizeText(req.body?.titleBn, 220) || titleEn;
    const summaryEn = sanitizeText(req.body?.summaryEn, 500);
    const summaryBn = sanitizeText(req.body?.summaryBn, 600) || summaryEn;
    const tag = sanitizeText(req.body?.tag, 50) || 'Briefing';
    const rawKeywords = Array.isArray(req.body?.keywords)
      ? req.body.keywords.map((k: unknown) => sanitizeText(k, 40)).filter(Boolean).slice(0, 8)
      : sanitizeText(req.body?.keywords, 200)
          .split(',')
          .map((k) => k.trim())
          .filter(Boolean)
          .slice(0, 8);
    const publishedAt = sanitizeText(req.body?.publishedAt, 20) || new Date().toISOString().slice(0, 10);
    const featured = Boolean(req.body?.featured);

    if (!titleEn || !summaryEn) {
      res.status(400).json({ error: 'Headline and summary are required.' });
      return;
    }

    const newItem: NewsItem = {
      id: `news-${crypto.randomUUID().slice(0, 8)}`,
      titleEn,
      titleBn,
      summaryEn,
      summaryBn,
      tag,
      keywords: rawKeywords,
      publishedAt,
      featured,
    };

    const items = readJsonFile<NewsItem[]>(NEWS_FILE, DEFAULT_NEWS);
    items.unshift(newItem);
    writeJsonFile(NEWS_FILE, items);
    res.status(201).json({ item: newItem });
  });

  app.put('/api/news/:id', (req, res) => {
    if (!verifyAdminToken(req.headers.authorization)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const targetId = sanitizeText(req.params.id, 64);
    const items = readJsonFile<NewsItem[]>(NEWS_FILE, DEFAULT_NEWS);
    const idx = items.findIndex((item) => item.id === targetId);
    if (idx === -1) {
      res.status(404).json({ error: 'News item not found.' });
      return;
    }

    const existing = items[idx];
    const updated: NewsItem = {
      ...existing,
      titleEn: sanitizeText(req.body?.titleEn, 180) || existing.titleEn,
      titleBn: sanitizeText(req.body?.titleBn, 220) || existing.titleBn,
      summaryEn: sanitizeText(req.body?.summaryEn, 500) || existing.summaryEn,
      summaryBn: sanitizeText(req.body?.summaryBn, 600) || existing.summaryBn,
      tag: sanitizeText(req.body?.tag, 50) || existing.tag,
      keywords: Array.isArray(req.body?.keywords)
        ? req.body.keywords.map((k: unknown) => sanitizeText(k, 40)).filter(Boolean).slice(0, 8)
        : existing.keywords,
      publishedAt: sanitizeText(req.body?.publishedAt, 20) || existing.publishedAt,
      featured: typeof req.body?.featured === 'boolean' ? req.body.featured : existing.featured,
    };

    items[idx] = updated;
    writeJsonFile(NEWS_FILE, items);
    res.json({ item: updated });
  });

  app.delete('/api/news/:id', (req, res) => {
    if (!verifyAdminToken(req.headers.authorization)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    const targetId = sanitizeText(req.params.id, 64);
    const items = readJsonFile<NewsItem[]>(NEWS_FILE, DEFAULT_NEWS);
    const next = items.filter((item) => item.id !== targetId);
    if (next.length === items.length) {
      res.status(404).json({ error: 'News item not found.' });
      return;
    }
    writeJsonFile(NEWS_FILE, next);
    res.json({ ok: true });
  });

  app.get('/api/testimonials', (_req, res) => {
    purgeExpiredInquiries();
    const inquiries = readJsonFile<StoredInquiry[]>(INQUIRIES_FILE, []);
    const publicOnes = inquiries
      .filter((item) => item.approvedTestimonial)
      .map((item) => ({
        id: item.id,
        name: item.name,
        roleTitle: item.roleTitle || 'Verified Client',
        organization: item.organization || 'Partner Organization',
        service: item.service,
        message: item.message,
        createdAt: item.createdAt.slice(0, 10),
      }));
    res.json({ testimonials: publicOnes });
  });

  app.get('/api/admin/inquiries', (req, res) => {
    if (!verifyAdminToken(req.headers.authorization)) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }
    purgeExpiredInquiries();
    const inquiries = readJsonFile<StoredInquiry[]>(INQUIRIES_FILE, []);
    res.json({ inquiries });
  });

  app.post('/api/inquiries', (req, res) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(`inq:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Rate limit exceeded. Please wait before submitting again.' });
      return;
    }

    // 1. Honeypot trap against automated agents & scrapers
    const honeypot = sanitizeText(req.body?.companyWebsiteTrap, 100);
    if (honeypot.length > 0) {
      res.status(403).json({ error: 'Automated submission blocked.' });
      return;
    }

    // 2. Signed Challenge + Timing + Human Trajectory Verification
    const challengeToken = typeof req.body?.challengeToken === 'string' ? req.body.challengeToken : '';
    const challengeRecord = verifyChallengeToken(challengeToken);
    if (!challengeRecord) {
      res.status(403).json({ error: 'Human verification token invalid or missing.' });
      return;
    }
    if (usedChallengeNonces.has(challengeRecord.id)) {
      res.status(403).json({ error: 'Verification challenge already used. Please refresh verification.' });
      return;
    }

    const elapsedMs = Date.now() - challengeRecord.issuedAt;
    if (elapsedMs < MIN_HUMAN_SOLVE_MS || elapsedMs > MAX_CHALLENGE_AGE_MS) {
      res.status(403).json({
        error: 'Submission blocked by anti-bot timing safeguard. Please complete the form at natural human pace.',
      });
      return;
    }

    const answerInput = Number(req.body?.humanAnswer);
    if (!Number.isFinite(answerInput) || answerInput !== challengeRecord.expectedAnswer) {
      res.status(403).json({ error: 'Human verification math check did not match.' });
      return;
    }

    const sliderProgress = Number(req.body?.sliderProgress);
    const pointerSamples = Number(req.body?.pointerSamples);
    if (!Number.isFinite(sliderProgress) || sliderProgress < 96 || !Number.isFinite(pointerSamples) || pointerSamples < 5) {
      res.status(403).json({ error: 'Please drag the human verification slider completely across.' });
      return;
    }

    usedChallengeNonces.set(challengeRecord.id, Date.now());

    // 3. Privacy & 6-Month Retention Consent
    if (req.body?.privacyAccepted !== true) {
      res.status(400).json({ error: 'You must accept the 6-month privacy and confidentiality rules.' });
      return;
    }

    // 4. Validate Required Fields
    const formType = sanitizeText(req.body?.formType, 60) || 'General Inquiry';
    const service = sanitizeText(req.body?.service, 160);
    const name = sanitizeText(req.body?.name, 120);
    const email = sanitizeText(req.body?.email, 160);
    const phone = sanitizeText(req.body?.phone, 40);
    const organization = sanitizeText(req.body?.organization, 140);
    const message = sanitizeText(req.body?.message, 2500);

    if (!service || !name || !email || !message) {
      res.status(400).json({ error: 'Service selection, name, email, and project details are required.' });
      return;
    }

    if (containsPoliticalContent(name, organization, message, service)) {
      res.status(403).json({
        error:
          'Strictly non-political policy enforced: political discussions are prohibited and result in a permanent lifetime ban.',
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    // 5. Optional Attachment Validation (doc, docx, jpeg, jpg, png, pdf)
    let attachmentName: string | null = null;
    let attachmentSavedAs: string | null = null;
    let attachmentSize: number | null = null;

    if (req.body?.attachment && typeof req.body.attachment === 'object') {
      const rawName = sanitizeText(req.body.attachment.name, 180);
      const rawMime = sanitizeText(req.body.attachment.mimeType, 120).toLowerCase();
      const rawBase64 = typeof req.body.attachment.base64 === 'string' ? req.body.attachment.base64 : '';

      if (rawName || rawBase64) {
        const ext = path.extname(rawName).toLowerCase();
        if (!ALLOWED_EXTENSIONS.has(ext) || (rawMime && !ALLOWED_MIME_TYPES.has(rawMime))) {
          res.status(400).json({ error: 'Only DOC, DOCX, JPEG, PNG, and PDF attachments are permitted.' });
          return;
        }

        const cleanBase64 = rawBase64.includes(',') ? rawBase64.split(',').pop() || '' : rawBase64;
        const decoded = Buffer.from(cleanBase64, 'base64');
        if (decoded.length === 0 || decoded.length > MAX_FILE_BYTES) {
          res.status(400).json({ error: 'Attachment must be non-empty and under 4 MB.' });
          return;
        }

        if (!validateMagicBytes(ext, decoded)) {
          res.status(400).json({ error: 'Uploaded file signature does not match its declared format.' });
          return;
        }

        const safeFileName = `${crypto.randomUUID()}${ext}`;
        const destPath = path.resolve(UPLOADS_DIR, safeFileName);
        if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
          res.status(400).json({ error: 'Invalid attachment destination.' });
          return;
        }

        fs.writeFileSync(destPath, decoded, { mode: 0o600 });
        attachmentName = path.basename(rawName);
        attachmentSavedAs = safeFileName;
        attachmentSize = decoded.length;
      }
    }

    const nowMs = Date.now();
    const record: StoredInquiry = {
      id: `INQ-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      formType,
      service,
      name,
      email,
      phone,
      organization,
      message,
      privacyAccepted: true,
      attachmentName,
      attachmentSavedAs,
      attachmentSize,
      createdAt: new Date(nowMs).toISOString(),
      expiresAt: new Date(nowMs + SIX_MONTHS_MS).toISOString(),
    };

    purgeExpiredInquiries();
    const inquiries = readJsonFile<StoredInquiry[]>(INQUIRIES_FILE, []);
    inquiries.unshift(record);
    writeJsonFile(INQUIRIES_FILE, inquiries);

    res.status(201).json({
      ok: true,
      referenceId: record.id,
      expiresAt: record.expiresAt.slice(0, 10),
    });
  });

  app.get('/api/pirojpur-posts', (_req, res) => {
    purgeExpiredInquiries();
    const posts = readJsonFile<PirojpurPost[]>(PIROJPUR_FILE, DEFAULT_PIROJPUR_POSTS);
    const safePosts = posts.map((post) => ({
      id: post.id,
      boardType: post.boardType,
      category: post.category,
      title: post.title,
      authorName: post.authorName,
      area: post.area,
      priceOrReward: post.priceOrReward,
      summary: post.summary,
      imageUrl: post.imageSavedAs ? `/api/pirojpur-media/${post.imageSavedAs}` : null,
      createdAt: post.createdAt.slice(0, 10),
    }));
    res.json({ posts: safePosts });
  });

  app.get('/api/pirojpur-media/:filename', (req, res) => {
    const filename = sanitizeText(req.params.filename, 80);
    if (!/^[a-f0-9-]{36}\.(jpg|jpeg|png)$/i.test(filename)) {
      res.status(404).end();
      return;
    }
    const targetPath = path.resolve(UPLOADS_DIR, filename);
    if (!targetPath.startsWith(UPLOADS_DIR + path.sep) || !fs.existsSync(targetPath)) {
      res.status(404).end();
      return;
    }
    const ext = path.extname(filename).toLowerCase();
    res.setHeader('Content-Type', ext === '.png' ? 'image/png' : 'image/jpeg');
    res.setHeader('Content-Security-Policy', "default-src 'none'");
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.sendFile(targetPath);
  });

  app.post('/api/pirojpur-posts', (req, res) => {
    const ip = req.ip || 'unknown';
    if (isRateLimited(`prj:${ip}`, 10, 15 * 60 * 1000)) {
      res.status(429).json({ error: 'Rate limit exceeded. Please wait before posting again.' });
      return;
    }

    const honeypot = sanitizeText(req.body?.companyWebsiteTrap, 100);
    if (honeypot.length > 0) {
      res.status(403).json({ error: 'Automated submission blocked.' });
      return;
    }

    const challengeToken = typeof req.body?.challengeToken === 'string' ? req.body.challengeToken : '';
    const challengeRecord = verifyChallengeToken(challengeToken);
    if (!challengeRecord || usedChallengeNonces.has(challengeRecord.id)) {
      res.status(403).json({ error: 'Human verification token invalid or already used.' });
      return;
    }

    const elapsedMs = Date.now() - challengeRecord.issuedAt;
    if (elapsedMs < MIN_HUMAN_SOLVE_MS || elapsedMs > MAX_CHALLENGE_AGE_MS) {
      res.status(403).json({ error: 'Anti-bot timing safeguard triggered. Please submit at human pace.' });
      return;
    }

    const answerInput = Number(req.body?.humanAnswer);
    const sliderProgress = Number(req.body?.sliderProgress);
    const pointerSamples = Number(req.body?.pointerSamples);
    if (
      !Number.isFinite(answerInput) ||
      answerInput !== challengeRecord.expectedAnswer ||
      !Number.isFinite(sliderProgress) ||
      sliderProgress < 96 ||
      !Number.isFinite(pointerSamples) ||
      pointerSamples < 5
    ) {
      res.status(403).json({ error: 'Human-only verification failed. Please retry.' });
      return;
    }

    if (req.body?.privacyAccepted !== true || req.body?.communityRulesAccepted !== true) {
      res.status(400).json({
        error:
          'You must accept both the 6-month privacy policy and the strictly non-political original-user conduct rules.',
      });
      return;
    }

    const boardType = req.body?.boardType;
    if (
      boardType !== 'lost-found' &&
      boardType !== 'rent-anything' &&
      boardType !== 'happy-post' &&
      boardType !== 'advice-complain'
    ) {
      res.status(400).json({ error: 'Invalid Pirojurian board type.' });
      return;
    }

    const service = sanitizeText(req.body?.service, 160);
    const category = sanitizeText(req.body?.category, 80) || service || 'General';
    const title = sanitizeText(req.body?.title, 160);
    const authorName = sanitizeText(req.body?.name, 100);
    const email = sanitizeText(req.body?.email, 160);
    const phone = sanitizeText(req.body?.phone, 40);
    const area = sanitizeText(req.body?.area, 120) || 'Pirojpur 8500';
    const priceOrReward = sanitizeText(req.body?.priceOrReward, 80);
    const summary = sanitizeText(req.body?.message, 1800);

    if (!title || !authorName || !email || !summary) {
      res.status(400).json({ error: 'Title, your real name, email, and details are required.' });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    if (containsPoliticalContent(title, authorName, area, priceOrReward, summary, category)) {
      res.status(403).json({
        error:
          'Blocked by Non-Political Policy: political conversation is strictly prohibited and triggers a lifetime ban.',
      });
      return;
    }

    usedChallengeNonces.set(challengeRecord.id, Date.now());

    let attachmentName: string | null = null;
    let attachmentSavedAs: string | null = null;
    let attachmentSize: number | null = null;
    let publicImageSavedAs: string | null = null;

    if (req.body?.attachment && typeof req.body.attachment === 'object') {
      const rawName = sanitizeText(req.body.attachment.name, 180);
      const rawMime = sanitizeText(req.body.attachment.mimeType, 120).toLowerCase();
      const rawBase64 = typeof req.body.attachment.base64 === 'string' ? req.body.attachment.base64 : '';

      if (rawName || rawBase64) {
        const ext = path.extname(rawName).toLowerCase();
        if (!ALLOWED_EXTENSIONS.has(ext) || (rawMime && !ALLOWED_MIME_TYPES.has(rawMime))) {
          res.status(400).json({ error: 'Only DOC, DOCX, JPEG, PNG, and PDF attachments are permitted.' });
          return;
        }
        const cleanBase64 = rawBase64.includes(',') ? rawBase64.split(',').pop() || '' : rawBase64;
        const decoded = Buffer.from(cleanBase64, 'base64');
        if (decoded.length === 0 || decoded.length > MAX_FILE_BYTES || !validateMagicBytes(ext, decoded)) {
          res.status(400).json({ error: 'Invalid or oversized file attachment.' });
          return;
        }
        const safeFileName = `${crypto.randomUUID()}${ext}`;
        const destPath = path.resolve(UPLOADS_DIR, safeFileName);
        if (!destPath.startsWith(UPLOADS_DIR + path.sep)) {
          res.status(400).json({ error: 'Invalid file destination.' });
          return;
        }
        fs.writeFileSync(destPath, decoded, { mode: 0o600 });
        attachmentName = path.basename(rawName);
        attachmentSavedAs = safeFileName;
        attachmentSize = decoded.length;
        if (ext === '.jpg' || ext === '.jpeg' || ext === '.png') {
          publicImageSavedAs = safeFileName;
        }
      }
    }

    const nowMs = Date.now();
    const expiresAt = new Date(nowMs + SIX_MONTHS_MS).toISOString();
    const postId = `PRJ-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;

    const newPost: PirojpurPost = {
      id: postId,
      boardType,
      category,
      title,
      authorName,
      area,
      priceOrReward: priceOrReward || (boardType === 'happy-post' ? 'Proud Milestone' : 'Contact via Desk'),
      summary,
      imageSavedAs: publicImageSavedAs,
      createdAt: new Date(nowMs).toISOString(),
      expiresAt,
    };

    purgeExpiredInquiries();
    const posts = readJsonFile<PirojpurPost[]>(PIROJPUR_FILE, DEFAULT_PIROJPUR_POSTS);
    posts.unshift(newPost);
    writeJsonFile(PIROJPUR_FILE, posts);

    // Also record private audit log entry (including email/phone) within 6-month purge window
    const inquiries = readJsonFile<StoredInquiry[]>(INQUIRIES_FILE, []);
    inquiries.unshift({
      id: postId,
      formType: `Pirojurian · ${boardType}`,
      service: service || boardType,
      name: authorName,
      email,
      phone,
      organization: area,
      message: `[${title}] ${summary}`,
      privacyAccepted: true,
      attachmentName,
      attachmentSavedAs,
      attachmentSize,
      createdAt: new Date(nowMs).toISOString(),
      expiresAt,
    });
    writeJsonFile(INQUIRIES_FILE, inquiries);

    res.status(201).json({
      ok: true,
      referenceId: postId,
      expiresAt: expiresAt.slice(0, 10),
      post: {
        id: newPost.id,
        boardType: newPost.boardType,
        category: newPost.category,
        title: newPost.title,
        authorName: newPost.authorName,
        area: newPost.area,
        priceOrReward: newPost.priceOrReward,
        summary: newPost.summary,
        imageUrl: newPost.imageSavedAs ? `/api/pirojpur-media/${newPost.imageSavedAs}` : null,
        createdAt: newPost.createdAt.slice(0, 10),
      },
    });
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EK's info & Tech server listening on port ${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

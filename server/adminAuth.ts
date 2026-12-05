import { createHmac, timingSafeEqual } from 'node:crypto';
import { Router, type Request, type RequestHandler } from 'express';

const COOKIE_NAME = 'lodonsoft_admin';
const SESSION_TTL_SECONDS = 8 * 60 * 60;
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_LOCK_MS = 15 * 60 * 1000;
const DEFAULT_ADMIN_HOST = 'admin.www.lodonsoft.com';

type AdminConfig = {
  username: string;
  password: string;
  secret: string;
};

type LoginAttempt = {
  count: number;
  lockedUntil: number;
};

const loginAttempts = new Map<string, LoginAttempt>();

function getAdminConfig(): AdminConfig | null {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!username || !password || password.length < 16 || !secret || secret.length < 32) {
    return null;
  }

  return { username, password, secret };
}

function isAdminHost(req: Request): boolean {
  const hostname = req.hostname.toLowerCase();
  const configuredHostValue = (process.env.ADMIN_HOST || DEFAULT_ADMIN_HOST).trim();
  let configuredHost = DEFAULT_ADMIN_HOST;
  try {
    configuredHost = new URL(
      configuredHostValue.includes('://')
        ? configuredHostValue
        : `https://${configuredHostValue}`
    ).hostname.toLowerCase();
  } catch {
    configuredHost = DEFAULT_ADMIN_HOST;
  }

  if (hostname === configuredHost || hostname === DEFAULT_ADMIN_HOST) return true;

  return (
    process.env.NODE_ENV !== 'production' &&
    (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1')
  );
}

function safeEqual(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left);
  const rightBuffer = Buffer.from(right);
  return leftBuffer.length === rightBuffer.length && timingSafeEqual(leftBuffer, rightBuffer);
}

function sign(expiry: string, secret: string): string {
  return createHmac('sha256', secret).update(expiry).digest('base64url');
}

function getSessionToken(req: Request): string | undefined {
  const cookie = req.headers.cookie
    ?.split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${COOKIE_NAME}=`));

  return cookie?.slice(COOKIE_NAME.length + 1);
}

function hasValidSession(req: Request, secret: string): boolean {
  const token = getSessionToken(req);
  if (!token) return false;

  const [expiry, signature, extra] = token.split('.');
  if (!expiry || !signature || extra !== undefined || !/^\d+$/.test(expiry)) return false;
  if (Number(expiry) <= Math.floor(Date.now() / 1000)) return false;

  return safeEqual(signature, sign(expiry, secret));
}

function hasSameOrigin(req: Request): boolean {
  const origin = req.get('origin');
  const host = req.get('host');
  if (!origin || !host) return false;

  try {
    return new URL(origin).host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}

function setSessionCookie(res: Parameters<RequestHandler>[1], expiry: string, secret: string): void {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${expiry}.${sign(expiry, secret)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL_SECONDS}${secure}`
  );
}

export const requireAdmin: RequestHandler = (req, res, next) => {
  if (!isAdminHost(req)) {
    res.status(404).json({ error: 'Not found' });
    return;
  }

  const config = getAdminConfig();
  if (!config) {
    res.status(503).json({
      error: 'Admin login is not configured. Set ADMIN_USERNAME, ADMIN_PASSWORD (16+ characters), and ADMIN_SESSION_SECRET (32+ characters).',
    });
    return;
  }

  if (!hasValidSession(req, config.secret)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !hasSameOrigin(req)) {
    res.status(403).json({ error: 'Cross-origin admin request rejected.' });
    return;
  }

  next();
};

export const protectAdminMethods = (...methods: string[]): RequestHandler => (req, res, next) => {
  if (methods.includes(req.method)) {
    requireAdmin(req, res, next);
    return;
  }

  next();
};

export const adminAuthRouter = Router();

adminAuthRouter.get('/session', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  if (!isAdminHost(req)) {
    res.status(404).json({ error: 'Not found' });
    return;
  }

  const config = getAdminConfig();
  if (!config) {
    res.status(503).json({
      error: 'Admin login is not configured. Set ADMIN_USERNAME, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET on the server.',
    });
    return;
  }

  if (!hasValidSession(req, config.secret)) {
    res.status(401).json({ authenticated: false });
    return;
  }

  res.json({ authenticated: true });
});

adminAuthRouter.post('/login', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  if (!isAdminHost(req)) {
    res.status(404).json({ error: 'Not found' });
    return;
  }

  const config = getAdminConfig();
  if (!config) {
    res.status(503).json({
      error: 'Admin login is not configured. Set ADMIN_USERNAME, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET on the server.',
    });
    return;
  }

  if (!hasSameOrigin(req)) {
    res.status(403).json({ error: 'Cross-origin admin login rejected.' });
    return;
  }

  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const attempt = loginAttempts.get(ip);
  const now = Date.now();

  if (attempt?.lockedUntil && attempt.lockedUntil > now) {
    res.status(429).json({ error: 'Too many login attempts. Try again later.' });
    return;
  }

  const username = typeof req.body?.username === 'string' ? req.body.username : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!safeEqual(username, config.username) || !safeEqual(password, config.password)) {
    const previousCount = attempt?.lockedUntil && attempt.lockedUntil <= now ? 0 : (attempt?.count ?? 0);
    const count = previousCount + 1;
    loginAttempts.set(ip, {
      count: count >= MAX_LOGIN_ATTEMPTS ? 0 : count,
      lockedUntil: count >= MAX_LOGIN_ATTEMPTS ? now + LOGIN_LOCK_MS : 0,
    });
    res.status(401).json({ error: 'Kullanıcı adı veya parola hatalı.' });
    return;
  }

  loginAttempts.delete(ip);
  const expiry = String(Math.floor(now / 1000) + SESSION_TTL_SECONDS);
  setSessionCookie(res, expiry, config.secret);
  res.json({ authenticated: true });
});

adminAuthRouter.post('/logout', (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  const origin = req.get('origin');
  if (!isAdminHost(req) || (origin && !hasSameOrigin(req))) {
    res.status(403).json({ error: 'Invalid admin logout request.' });
    return;
  }

  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0${secure}`
  );
  res.json({ authenticated: false });
});

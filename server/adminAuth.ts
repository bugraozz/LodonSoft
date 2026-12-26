import { createHmac, timingSafeEqual } from 'node:crypto';
import { Router, type Request, type RequestHandler } from 'express';
import { getClientIp } from './middleware/rateLimit';

const COOKIE_NAME = 'lodonsoft_admin';
const SESSION_TTL_SECONDS = 8 * 60 * 60;
const MAX_LOGIN_ATTEMPTS = 5;
const LOCK_DURATIONS_MS = [15 * 60 * 1000, 60 * 60 * 1000, 24 * 60 * 60 * 1000];
const GLOBAL_FAIL_WINDOW_MS = 15 * 60 * 1000;
const GLOBAL_MAX_FAILS = 25;
const FAILED_LOGIN_DELAY_MS = 350;
const DEFAULT_ADMIN_HOST = 'admin.www.lodonsoft.com';

type AdminConfig = {
  username: string;
  password: string;
  secret: string;
};

type LoginAttempt = {
  count: number;
  strikes: number;
  lockedUntil: number;
  lastAttempt: number;
};

const loginAttempts = new Map<string, LoginAttempt>();
let globalFailedTimestamps: number[] = [];

// Periodic cleanup for expired lockout records
const lockoutCleanup = setInterval(() => {
  const now = Date.now();
  for (const [ip, attempt] of loginAttempts.entries()) {
    if (attempt.lockedUntil <= now && now - attempt.lastAttempt > 24 * 60 * 60 * 1000) {
      loginAttempts.delete(ip);
    }
  }
  globalFailedTimestamps = globalFailedTimestamps.filter((ts) => now - ts < GLOBAL_FAIL_WINDOW_MS);
}, 15 * 60 * 1000);
lockoutCleanup.unref?.();

function isAllowedAdminIp(req: Request): boolean {
  const rawList = (process.env.ADMIN_ALLOWED_IPS || '').trim();
  if (!rawList) return true;
  const allowed = rawList
    .split(',')
    .map((ip) => ip.trim())
    .filter(Boolean);
  if (allowed.length === 0) return true;
  const clientIp = getClientIp(req);
  return allowed.includes(clientIp);
}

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
  const secFetchSite = req.get('sec-fetch-site');
  if (secFetchSite && secFetchSite !== 'same-origin' && secFetchSite !== 'none') {
    return false;
  }

  const origin = req.get('origin');
  const host = req.get('host');
  if (!origin || !host) return false;

  try {
    return new URL(origin).host.toLowerCase() === host.toLowerCase();
  } catch {
    return false;
  }
}

export function isRequestOnAdminHost(req: Request): boolean {
  return isAdminHost(req);
}

function setSessionCookie(res: Parameters<RequestHandler>[1], expiry: string, secret: string): void {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${expiry}.${sign(expiry, secret)}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${SESSION_TTL_SECONDS}${secure}`
  );
}

export const requireAdmin: RequestHandler = (req, res, next) => {
  if (!isAdminHost(req) || !isAllowedAdminIp(req)) {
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

  if (!isAdminHost(req) || !isAllowedAdminIp(req)) {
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

adminAuthRouter.post('/login', async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');

  if (!isAdminHost(req) || !isAllowedAdminIp(req)) {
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

  const ip = getClientIp(req);
  const attempt = loginAttempts.get(ip);
  const now = Date.now();

  globalFailedTimestamps = globalFailedTimestamps.filter((ts) => now - ts < GLOBAL_FAIL_WINDOW_MS);
  if (globalFailedTimestamps.length >= GLOBAL_MAX_FAILS) {
    console.warn(`[AdminSecurity] Global login throttle triggered from IP ${ip}`);
    res.status(429).json({
      error: 'Çok fazla başarısız giriş denemesi tespit edildi. Lütfen 15 dakika sonra tekrar deneyin.',
    });
    return;
  }

  if (attempt?.lockedUntil && attempt.lockedUntil > now) {
    const remainingMinutes = Math.max(1, Math.ceil((attempt.lockedUntil - now) / 60_000));
    res.setHeader('Retry-After', String(Math.ceil((attempt.lockedUntil - now) / 1000)));
    res.status(429).json({
      error: `Çok fazla hatalı deneme nedeniyle giriş geçici olarak kilitlendi. ${remainingMinutes} dakika sonra tekrar deneyin.`,
    });
    return;
  }

  const username = typeof req.body?.username === 'string' ? req.body.username : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!safeEqual(username, config.username) || !safeEqual(password, config.password)) {
    const previousCount = attempt?.lockedUntil && attempt.lockedUntil <= now ? 0 : (attempt?.count ?? 0);
    const previousStrikes = attempt?.strikes ?? 0;
    const count = previousCount + 1;
    const isLockingNow = count >= MAX_LOGIN_ATTEMPTS;
    const nextStrikes = isLockingNow ? previousStrikes + 1 : previousStrikes;
    const lockDuration =
      LOCK_DURATIONS_MS[Math.min(nextStrikes - 1, LOCK_DURATIONS_MS.length - 1)] ??
      LOCK_DURATIONS_MS[0];

    loginAttempts.set(ip, {
      count: isLockingNow ? 0 : count,
      strikes: nextStrikes,
      lockedUntil: isLockingNow ? now + lockDuration : 0,
      lastAttempt: now,
    });
    globalFailedTimestamps.push(now);

    console.warn(
      `[AdminSecurity] Failed login from IP=${ip} attempt=${count}/${MAX_LOGIN_ATTEMPTS}` +
        (isLockingNow ? ` LOCKED for ${Math.round(lockDuration / 60_000)}m (strike ${nextStrikes})` : '')
    );

    // Artificial delay slows down automated brute-force / password spraying
    await new Promise((resolve) => setTimeout(resolve, FAILED_LOGIN_DELAY_MS));

    res.status(401).json({ error: 'Kullanıcı adı veya parola hatalı.' });
    return;
  }

  loginAttempts.delete(ip);
  console.info(`[AdminSecurity] Successful admin login from IP=${ip}`);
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

import type { Request, RequestHandler } from 'express';

interface RateLimitOptions {
  /** Sliding window duration in milliseconds. */
  windowMs: number;
  /** Maximum requests allowed per IP inside the window. */
  maxRequests: number;
  /** Optional minimum cooldown in milliseconds between two consecutive requests from the same IP. */
  cooldownMs?: number;
  /** Custom error message returned on 429. */
  message: string;
  /** Optional key prefix to separate limiters. */
  keyPrefix: string;
}

interface BucketEntry {
  timestamps: number[];
  lastSeen: number;
}

const stores = new Map<string, Map<string, BucketEntry>>();

export function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim().length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

export function createIpRateLimiter(options: RateLimitOptions): RequestHandler {
  const store = new Map<string, BucketEntry>();
  stores.set(options.keyPrefix, store);

  // Periodically prune stale entries so memory stays bounded under flood traffic.
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (now - entry.lastSeen > options.windowMs) {
        store.delete(key);
      }
    }
  }, Math.max(60_000, Math.min(options.windowMs, 10 * 60_000)));
  cleanupTimer.unref?.();

  return (req, res, next) => {
    const ip = getClientIp(req);
    const now = Date.now();
    const entry = store.get(ip) ?? { timestamps: [], lastSeen: now };

    // Remove timestamps outside sliding window
    entry.timestamps = entry.timestamps.filter((ts) => now - ts < options.windowMs);
    entry.lastSeen = now;

    if (options.cooldownMs && entry.timestamps.length > 0) {
      const lastTs = entry.timestamps[entry.timestamps.length - 1];
      const elapsed = now - lastTs;
      if (elapsed < options.cooldownMs) {
        const retrySeconds = Math.ceil((options.cooldownMs - elapsed) / 1000);
        res.setHeader('Retry-After', String(retrySeconds));
        res.status(429).json({
          error: `Çok hızlı işlem yaptınız. Lütfen ${retrySeconds} saniye bekleyip tekrar deneyin.`,
        });
        return;
      }
    }

    if (entry.timestamps.length >= options.maxRequests) {
      const oldest = entry.timestamps[0];
      const retrySeconds = Math.max(1, Math.ceil((options.windowMs - (now - oldest)) / 1000));
      const retryMinutes = Math.ceil(retrySeconds / 60);
      res.setHeader('Retry-After', String(retrySeconds));
      res.status(429).json({
        error: `${options.message} (${retryMinutes} dakika sonra tekrar deneyin.)`,
      });
      return;
    }

    entry.timestamps.push(now);
    store.set(ip, entry);
    next();
  };
}

/** Max 3 quote submissions per IP in 15 minutes, with a 60s cooldown between requests. */
export const quoteSubmissionLimiter = createIpRateLimiter({
  keyPrefix: 'quote-submit',
  windowMs: 15 * 60 * 1000,
  maxRequests: 3,
  cooldownMs: 60 * 1000,
  message: 'Aynı IP adresinden çok fazla teklif talebi gönderildi.',
});

/** Max 3 appointment submissions per IP in 15 minutes, with a 60s cooldown between requests. */
export const appointmentSubmissionLimiter = createIpRateLimiter({
  keyPrefix: 'appointment-submit',
  windowMs: 15 * 60 * 1000,
  maxRequests: 3,
  cooldownMs: 60 * 1000,
  message: 'Aynı IP adresinden çok fazla randevu talebi gönderildi.',
});

/** Max 3 public testimonial submissions per IP in 30 minutes, with a 60s cooldown. */
export const testimonialSubmissionLimiter = createIpRateLimiter({
  keyPrefix: 'testimonial-submit',
  windowMs: 30 * 60 * 1000,
  maxRequests: 3,
  cooldownMs: 60 * 1000,
  message: 'Aynı IP adresinden çok fazla değerlendirme gönderildi.',
});

/** General API flood protection: max 120 requests per IP per minute. */
export const generalApiLimiter = createIpRateLimiter({
  keyPrefix: 'api-general',
  windowMs: 60 * 1000,
  maxRequests: 120,
  message: 'Çok fazla istek gönderildi.',
});

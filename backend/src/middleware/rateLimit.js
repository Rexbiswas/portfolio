const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 20;

export function createRateLimiter({ windowMs = WINDOW_MS, max = MAX_REQUESTS_PER_WINDOW } = {}) {
  const buckets = new Map();

  return function rateLimitMiddleware(req, res, next) {
    const key = req.ip || req.socket?.remoteAddress || 'local';
    const now = Date.now();
    const recent = (buckets.get(key) || []).filter((ts) => now - ts < windowMs);

    if (recent.length >= max) {
      const oldest = recent[0];
      const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return res.status(429).json({
        error: 'Too many Persona AI requests. Please wait a moment and try again.',
        code: 'RATE_LIMIT',
      });
    }

    recent.push(now);
    buckets.set(key, recent);
    return next();
  };
}

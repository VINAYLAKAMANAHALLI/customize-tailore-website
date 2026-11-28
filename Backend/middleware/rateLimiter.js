/**
 * Lightweight in-memory IP rate limiter factory (no external dependencies).
 * @param {Object} options
 * @param {number} [options.windowMs=900000] - Time window in milliseconds
 * @param {number} [options.max=60] - Max requests per IP per window
 * @param {string} [options.message] - Error message when rate limit is exceeded
 * @returns {Function} Express middleware
 */
export const createRateLimiter = ({
  windowMs = 15 * 60 * 1000,
  max = 60,
  message = "Too many requests, please try again later.",
} = {}) => {
  const hits = new Map();

  // Periodically prune expired entries to prevent unbounded memory growth
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [ip, record] of hits.entries()) {
      if (now > record.resetTime) {
        hits.delete(ip);
      }
    }
  }, windowMs);

  if (typeof cleanupTimer.unref === "function") {
    cleanupTimer.unref();
  }

  return (req, res, next) => {
    const forwarded = req.headers["x-forwarded-for"];
    const ip =
      (typeof forwarded === "string" && forwarded.split(",")[0].trim()) ||
      req.ip ||
      req.socket?.remoteAddress ||
      "unknown";

    const now = Date.now();
    let record = hits.get(ip);

    if (!record || now > record.resetTime) {
      record = { count: 1, resetTime: now + windowMs };
      hits.set(ip, record);
    } else {
      record.count += 1;
    }

    res.setHeader("X-RateLimit-Limit", String(max));
    res.setHeader("X-RateLimit-Remaining", String(Math.max(0, max - record.count)));
    res.setHeader("X-RateLimit-Reset", String(Math.ceil(record.resetTime / 1000)));

    if (record.count > max) {
      return res.status(429).json({ message });
    }

    next();
  };
};

export const loginRateLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15,
  message: "Too many login attempts. Please try again after 15 minutes.",
});

export const reviewRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 5,
  message: "Too many review submissions. Please try again later.",
});

export const contactRateLimiter = createRateLimiter({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10,
  message: "Too many inquiries submitted. Please try again later.",
});

export default createRateLimiter;

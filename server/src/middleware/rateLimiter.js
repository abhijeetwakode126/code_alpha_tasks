const rateLimit = require('express-rate-limit');

/**
 * Factory function — returns a configured rate-limiter middleware.
 *
 * Usage in app.js:
 *   app.use('/api/auth', rateLimiter({ windowMs: 15 * 60 * 1000, max: 20 }));
 *   app.use('/api',      rateLimiter({ windowMs: 15 * 60 * 1000, max: 300 }));
 */
const rateLimiter = ({ windowMs, max }) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true,  // Return rate limit info in the RateLimit-* headers
    legacyHeaders:   false,  // Disable the X-RateLimit-* headers
    message: {
      success: false,
      message: 'Too many requests, please try again later.',
    },
  });

module.exports = { rateLimiter };
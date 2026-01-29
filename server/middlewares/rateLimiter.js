const { errorResponse } = require('../utils/errorResponse');

// Simple in-memory rate limiter
// For production, use Redis-based rate limiter
class RateLimiter {
    constructor(maxRequests = 100, windowMs = 15 * 60 * 1000) {
        this.maxRequests = maxRequests;
        this.windowMs = windowMs;
        this.requests = new Map();
    }

    middleware() {
        return (req, res, next) => {
            const key = req.ip || req.connection.remoteAddress;
            const now = Date.now();

            if (!this.requests.has(key)) {
                this.requests.set(key, []);
            }

            // Remove old requests outside the window
            const requests = this.requests.get(key);
            const recentRequests = requests.filter(
                timestamp => now - timestamp < this.windowMs
            );

            if (recentRequests.length >= this.maxRequests) {
                return res.status(429).json(
                    errorResponse(
                        'Too many requests. Please try again later.',
                        429,
                        'RATE_LIMIT_EXCEEDED'
                    )
                );
            }

            recentRequests.push(now);
            this.requests.set(key, recentRequests);

            // Cleanup old entries
            if (this.requests.size > 1000) {
                const oldestKey = this.requests.keys().next().value;
                this.requests.delete(oldestKey);
            }

            next();
        };
    }
}

module.exports = RateLimiter;

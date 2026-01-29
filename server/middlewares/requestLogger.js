const Logger = require('../utils/logger');

// Request logging middleware
const requestLogger = (req, res, next) => {
    const startTime = Date.now();

    // Log request
    Logger.info(`${req.method} ${req.path}`, {
        ip: req.ip || req.connection.remoteAddress,
        body: req.body ? Object.keys(req.body) : 'none'
    });

    // Log response
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        Logger.info(`Response: ${res.statusCode}`, {
            path: req.path,
            duration: `${duration}ms`
        });
    });

    next();
};

module.exports = requestLogger;

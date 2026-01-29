const Logger = require('../utils/logger');
const { errorResponse } = require('../utils/errorResponse');

// Global error handling middleware
const errorHandler = (err, req, res, next) => {
    Logger.error('Error occurred:', {
        message: err.message,
        statusCode: err.statusCode || 500,
        path: req.path,
        method: req.method
    });

    const statusCode = err.statusCode || 500;
    const errorCode = err.errorCode || 'INTERNAL_ERROR';

    return res.status(statusCode).json(
        errorResponse(err.message || 'Internal Server Error', statusCode, errorCode)
    );
};

module.exports = errorHandler;

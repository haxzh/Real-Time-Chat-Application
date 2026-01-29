// Custom Error Class for standardized error handling
class CustomError extends Error {
    constructor(message, statusCode = 500, errorCode = 'INTERNAL_ERROR') {
        super(message);
        this.statusCode = statusCode;
        this.errorCode = errorCode;
        this.timestamp = new Date();
        
        // Maintain proper stack trace
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = CustomError;

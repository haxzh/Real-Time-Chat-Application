// Standardized error response format
const errorResponse = (message, statusCode = 500, errorCode = 'INTERNAL_ERROR') => {
    return {
        success: false,
        message,
        statusCode,
        errorCode,
        timestamp: new Date().toISOString()
    };
};

// Standardized success response format
const successResponse = (message, data = null, statusCode = 200) => {
    return {
        success: true,
        message,
        data,
        statusCode,
        timestamp: new Date().toISOString()
    };
};

module.exports = { errorResponse, successResponse };

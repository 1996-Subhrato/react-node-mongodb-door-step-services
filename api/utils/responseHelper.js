/**
 * Standardized API Response Helper
 * Provides backward-compatible responses for existing frontend
 * while aligning with production-grade standards.
 */

const sendSuccess = (res, message = 'Success', data = null, statusCode = 200, extra = {}) => {
    return res.status(statusCode).json({
        success: true,
        error: false,
        message,
        data,
        result: data,
        ...extra
    });
};

const sendError = (res, message = 'An error occurred', statusCode = 400, details = null) => {
    return res.status(statusCode).json({
        success: false,
        error: true,
        message,
        ...(details && { errorDetails: details })
    });
};

module.exports = {
    sendSuccess,
    sendError
};

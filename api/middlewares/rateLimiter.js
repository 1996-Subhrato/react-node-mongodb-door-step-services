const rateLimit = require('express-rate-limit');

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 50, // limit each IP to 50 requests per windowMs
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        error: true,
        success: false,
        message: 'Too many login or verification attempts. Please try again after 15 minutes.'
    }
});

const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        error: true,
        success: false,
        message: 'Too many requests from this IP. Please try again later.'
    }
});

module.exports = {
    authLimiter,
    apiLimiter
};

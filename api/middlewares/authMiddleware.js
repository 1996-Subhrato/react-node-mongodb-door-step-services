const { verifyToken } = require('../utils/jwt');

function userAuthMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: true, success: false, message: 'SignIn' });
    }

    try {
        const token = authHeader.split(" ")[1];
        const data = verifyToken(token);
        
        // Strict Role-Based Access Control
        if (!data || data.role !== 'user') {
            return res.status(403).json({ error: true, success: false, message: 'Access denied: User authorization required' });
        }

        req.userInfo = data;
        next();
    } catch (error) {
        return res.status(401).json({ error: true, success: false, message: error.name === 'TokenExpiredError' ? 'Token expired. Please SignIn' : 'Invalid token. Please SignIn' });
    }
}

function adminAuthMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: true, success: false, message: 'SignIn' });
    }

    try {
        const token = authHeader.split(" ")[1];
        const data = verifyToken(token);

        // Strict Role-Based Access Control
        if (!data || data.role !== 'admin') {
            return res.status(403).json({ error: true, success: false, message: 'Access denied: Administrator authorization required' });
        }

        req.adminInfo = data;
        next();
    } catch (error) {
        return res.status(401).json({ error: true, success: false, message: error.name === 'TokenExpiredError' ? 'Token expired. Please SignIn' : 'Invalid token. Please SignIn' });
    }
}

function partnerAuthMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: true, success: false, message: 'SignIn' });
    }

    try {
        const token = authHeader.split(" ")[1];
        const data = verifyToken(token);

        // Strict Role-Based Access Control
        if (!data || data.role !== 'partner') {
            return res.status(403).json({ error: true, success: false, message: 'Access denied: Partner authorization required' });
        }

        req.partnerInfo = data;
        next();
    } catch (error) {
        return res.status(401).json({ error: true, success: false, message: error.name === 'TokenExpiredError' ? 'Token expired. Please SignIn' : 'Invalid token. Please SignIn' });
    }
}

module.exports = { userAuthMiddleware, adminAuthMiddleware, partnerAuthMiddleware };

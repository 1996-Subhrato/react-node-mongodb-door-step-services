require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const fileUpload = require('express-fileupload');
const path = require('path');

const publicRoutes = require('./routes/publicRoutes');
const adminRoutes = require('./routes/adminRoutes');
const userRoutes = require('./routes/userRoutes');
const partnerRoutes = require('./routes/partnerRoutes');

const app = express();

// Security Middlewares
app.use(helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" } // Allow static images to load across origins
}));

// CORS Configuration
const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
app.use(cors({
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps, curl, or server-to-server) or matching origin
        if (!origin || origin === allowedOrigin || origin.startsWith('http://localhost:')) {
            return callback(null, true);
        }
        return callback(new Error('Blocked by CORS policy'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body Parsing & Uploads
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(fileUpload({
    limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB file size limit
    abortOnLimit: true,
    createParentPath: true
}));

// Static Assets
app.use(express.static(path.join(__dirname, "public")));

// Health Check
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'healthy', timestamp: new Date().toISOString() });
});

// Mount Routes
app.use('/', publicRoutes);
app.use('/', adminRoutes);
app.use('/', userRoutes);
app.use('/', partnerRoutes);

// 404 Route Handler
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        error: true,
        message: `Endpoint ${req.method} ${req.originalUrl} not found`
    });
});

// Global Error Handler Middleware (as per coding standards)
app.use((err, req, res, next) => {
    console.error('Unhandled Application Error:', err.stack || err.message);
    const statusCode = err.status || 500;
    res.status(statusCode).json({
        success: false,
        error: true,
        message: err.message || 'Internal Server Error',
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
});

const port = process.env.PORT || 5000;

if (require.main === module) {
    app.listen(port, () => {
        console.log(`CareCall Server is running on port ${port} in ${process.env.NODE_ENV || 'development'} mode`);
    });
}

module.exports = app;

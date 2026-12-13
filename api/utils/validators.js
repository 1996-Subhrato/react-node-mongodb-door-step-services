const { ObjectId } = require('mongodb');
const path = require('path');
const fs = require('fs');

/**
 * Validate if a string is a valid MongoDB ObjectId
 */
const isValidObjectId = (id) => {
    if (!id || typeof id !== 'string') return false;
    return ObjectId.isValid(id) && (new ObjectId(id)).toString() === id;
};

/**
 * Sanitize query input to prevent NoSQL injection
 */
const sanitizeInput = (input) => {
    if (typeof input !== 'object' || input === null) return input;
    const sanitized = {};
    for (const key in input) {
        if (!key.startsWith('$')) {
            sanitized[key] = typeof input[key] === 'object' ? sanitizeInput(input[key]) : input[key];
        }
    }
    return sanitized;
};

/**
 * Safe File Upload Processor
 * Enforces file existence, allowed extensions/MIME types, and generates unique safe filename.
 */
const ALLOWED_EXTENSIONS = ['.png', '.jpg', '.jpeg', '.webp'];
const ALLOWED_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

const processUploadedPhoto = async (files, fieldName = 'photo', uploadDir = 'public/images') => {
    if (!files || !files[fieldName]) {
        return { success: false, error: 'No image file uploaded' };
    }

    const file = files[fieldName];

    if (file.size > MAX_FILE_SIZE) {
        return { success: false, error: 'File size exceeds maximum limit of 5MB' };
    }

    const ext = path.extname(file.name).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext) || !ALLOWED_MIME_TYPES.includes(file.mimetype)) {
        return { success: false, error: 'Invalid file type. Only PNG, JPG, and WEBP images are allowed.' };
    }

    // Ensure upload directory exists
    if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Generate safe, collision-resistant filename (timestamp + random hex + clean ext)
    const randomHex = Math.random().toString(36).substring(2, 10);
    const safeFileName = `upload_${Date.now()}_${randomHex}${ext}`;
    const serverPath = path.join(uploadDir, safeFileName);
    const dbPath = `/images/${safeFileName}`;

    await file.mv(serverPath);

    return {
        success: true,
        fileName: safeFileName,
        serverPath,
        dbPath
    };
};

module.exports = {
    isValidObjectId,
    sanitizeInput,
    processUploadedPhoto
};

// REUSABLE CODE SNIPPETS & HELPERS

/**
 * BACKEND HELPERS
 */

// 1. Generic DB Update Helper
// Generates SET clause for parameterized update
const generateUpdateQuery = (data, idColumn = 'id') => {
    const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = Object.values(data);
    return { fields, values };
};

// 2. Global Error Handler Middleware Template
const errorHandler = (err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        success: false,
        message: "Something went wrong",
        error: process.env.NODE_ENV === 'development' ? err.message : {}
    });
};

/**
 * FRONTEND HELPERS
 */

// 3. Indian Price Formatter
export const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(price || 0);
};

// 4. Image URL Resolver
// Handles local vs production asset paths
export const getImageUrl = (photo) => {
    if (!photo) return '/assets/img/placeholder.png';
    if (photo.startsWith('http')) return photo;
    const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
    const cleanPath = photo.startsWith('/') ? photo : `/uploads/${photo}`;
    return `${base}${cleanPath}`;
};

// 5. API Response Handler Wrapper
// Useful for keeping components dry from try-catch
export const handleApi = async (promise) => {
    try {
        const res = await promise;
        return [res.data.data, null];
    } catch (err) {
        return [null, err.response?.data?.message || "Operation failed"];
    }
};

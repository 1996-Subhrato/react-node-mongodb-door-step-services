import { Server_URL2 } from './config';

/**
 * Format numeric price to Indian Rupee currency standard
 */
export const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(Number(price) || 0);
};

/**
 * Image URL Resolver
 * Handles placeholder, absolute URLs, and server upload paths
 */
export const getImageUrl = (photo, fallback = '/category.png') => {
    if (!photo) return fallback;
    if (photo.startsWith('http://') || photo.startsWith('https://')) return photo;
    const cleanPath = photo.startsWith('/') ? photo : `/${photo}`;
    return `${Server_URL2}${cleanPath}`;
};

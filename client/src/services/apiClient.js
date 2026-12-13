import axios from 'axios';
import { utilityFunctions } from '../utils/module';
import { Server_URL2 } from '../utils/config';

const apiClient = axios.create({
    baseURL: Server_URL2,
    timeout: 15000,
});

// Request interceptor: attach bearer token automatically if present
apiClient.interceptors.request.use(
    (config) => {
        const adminToken = utilityFunctions.getCookieValue('adminAuthToken');
        const userToken = utilityFunctions.getCookieValue('userAuthToken');
        const partnerToken = utilityFunctions.getCookieValue('partnerAuthToken');

        const token = adminToken || userToken || partnerToken;
        if (token && !config.headers.Authorization) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// Response interceptor: handle 401 / 403 globally
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && (error.response.status === 401 || error.response.status === 403)) {
            const currentPath = window.location.pathname;
            if (currentPath.startsWith('/admin') && currentPath !== '/admin-login') {
                utilityFunctions.removeCookie('adminAuthToken');
                window.location.href = '/admin-login';
            } else if (currentPath.startsWith('/user') && currentPath !== '/user-login') {
                utilityFunctions.removeCookie('userAuthToken');
                window.location.href = '/user-login';
            } else if (currentPath.startsWith('/partner') && currentPath !== '/partner-login') {
                utilityFunctions.removeCookie('partnerAuthToken');
                window.location.href = '/partner-login';
            }
        }
        return Promise.reject(error);
    }
);

export default apiClient;

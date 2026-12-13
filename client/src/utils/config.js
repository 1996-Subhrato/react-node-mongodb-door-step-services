const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
export const Server_URL = API_BASE.endsWith('/') ? API_BASE : `${API_BASE}/`;
export const Server_URL2 = API_BASE.endsWith('/') ? API_BASE.slice(0, -1) : API_BASE;

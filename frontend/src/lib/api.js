import axios from 'axios';

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
    timeout: 10000,
});

export const checkDomain = async (domain) => {
    const { data } = await api.post('/check-domain', { domain });
    return data;
};

export const fetchBlacklist = async ({ page = 1, search = '', category = '' }) => {
    const { data } = await api.get('/blacklist', {
        params: { page, search, category },
    });
    return data;
};

export const addBlacklist = async ({ domain, category, source = 'user' }) => {
    const { data } = await api.post('/blacklist', { domain, category, source });
    return data;
};

export const exportBlacklist = async ({ search = '', category = '' } = {}) => {
    const response = await api.get('/blacklist/export', {
        params: { search, category },
        responseType: 'blob',
    });
    return response.data;
};

export const syncBlacklist = async () => {
    const etag = localStorage.getItem('nj_sync_etag');

    const response = await api.post('/blacklist/sync', null, {
        headers: etag ? { 'If-None-Match': etag } : {},
        validateStatus: (status) => status === 200 || status === 304,
    });

    // When unchanged, reuse previous metadata to avoid UI flicker
    if (response.status === 304) {
        const cachedCount = localStorage.getItem('nj_sync_count');
        return {
            unchanged: true,
            hash: etag,
            count: cachedCount ? Number(cachedCount) : undefined,
        };
    }

    const { data } = response;
    if (data?.hash) localStorage.setItem('nj_sync_etag', data.hash);
    if (data?.count !== undefined) localStorage.setItem('nj_sync_count', data.count);
    return data;
};

export const fetchBlacklistStats = async () => {
    const { data } = await api.get('/blacklist/stats');
    return data;
};

export const logBlock = async ({ domain, action }) => {
    const { data } = await api.post('/block-log', { domain, action });
    return data;
};

export default api;

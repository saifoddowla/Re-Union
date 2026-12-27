import axios from 'axios';

// In the browser we call same-origin /api (Next rewrites → backend).
// On the server (RSC/SSR) we call the backend directly.
const baseURL =
  typeof window === 'undefined'
    ? `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api`
    : '/api';

const api = axios.create({ baseURL, withCredentials: true });

let accessToken = null;
export const setAccessToken = (t) => {
  accessToken = t;
};
export const getAccessToken = () => accessToken;

api.interceptors.request.use((config) => {
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// Auto-refresh once on 401, then retry the original request.
let refreshing = null;
api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    if (status === 401 && !original._retry && !original.url?.includes('/auth/')) {
      original._retry = true;
      try {
        refreshing = refreshing || axios.post(`${baseURL}/auth/refresh`, {}, { withCredentials: true });
        const { data } = await refreshing;
        refreshing = null;
        setAccessToken(data.accessToken);
        original.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(original);
      } catch (e) {
        refreshing = null;
        setAccessToken(null);
      }
    }
    return Promise.reject(error);
  }
);

// Helper to surface Bengali error messages.
export const apiError = (err) =>
  err?.response?.data?.message || err?.message || 'একটি ত্রুটি ঘটেছে, আবার চেষ্টা করুন';

export default api;

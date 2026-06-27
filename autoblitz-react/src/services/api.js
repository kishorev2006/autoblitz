import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
});

// Interceptor to add auth token
api.interceptors.request.use((config) => {
  const sessionData = localStorage.getItem('proauto_session');
  if (sessionData) {
    try {
      const session = JSON.parse(sessionData);
      if (session && session.token) {
        config.headers.Authorization = `Bearer ${session.token}`;
      }
    } catch (e) {
      // Ignore
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('proauto_session');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    const message = error.response?.data?.message || error.message;
    return Promise.reject(new Error(message));
  }
);

export default api;

import api from './api';

export const authService = {
  register: async (userData) => {
    return await api.post('/auth/register', userData);
  },

  login: async (credentials) => {
    return await api.post('/auth/login', credentials);
  },

  logout: async () => {
    return await api.post('/auth/logout');
  },

  getCurrentUser: async () => {
    return await api.get('/auth/me');
  },

  changePassword: async (passwords) => {
    return await api.patch('/auth/change-password', passwords);
  },

  getOAuthProviders: async () => {
    return await api.get('/auth/oauth/providers');
  },

  initOAuth: async (provider, redirectUri) => {
    return await api.post(`/auth/oauth/${provider}/init`, { redirectUri });
  },

  exchangeOAuthCode: async (provider, payload) => {
    return await api.post(`/auth/oauth/${provider}/exchange`, payload);
  },

  getOAuthUrl: (provider) => {
    const apiBase = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '');
    return `${apiBase}/auth/oauth/${provider}`;
  }
};

import api from './api';

export const aiService = {
  analyzeIssue: async ({ title, description }) => {
    return await api.post('/ai/analyze', { title, description });
  }
};

import api from './api';

export const notificationService = {
  getNotifications: async (limit = 20) => {
    return await api.get('/notifications', { params: { limit } });
  },

  getUnreadCount: async () => {
    return await api.get('/notifications/unread-count');
  },

  markAsRead: async (id) => {
    return await api.patch(`/notifications/${id}/read`);
  },

  markAllAsRead: async () => {
    return await api.patch('/notifications/read-all');
  }
};

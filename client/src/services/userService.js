import api from './api';

export const userService = {
  getProfile: async () => {
    return await api.get('/users/profile');
  },

  updateProfile: async (data) => {
    return await api.patch('/users/profile', data);
  },

  // Admin-only endpoints
  getAllUsers: async (params) => {
    return await api.get('/users', { params });
  },

  updateUserStatus: async (userId, isActive) => {
    return await api.patch(`/users/${userId}/status`, { isActive });
  },

  updateUserRole: async (userId, role) => {
    return await api.patch(`/users/${userId}/role`, { role });
  },

  createStaffAccount: async (data) => {
    return await api.post('/users/staff', data);
  },

  getWorkers: async (params) => {
    return await api.get('/users/workers', { params });
  },

  updateWorkerAvailability: async (userId, availabilityStatus) => {
    return await api.patch(`/users/workers/${userId}/availability`, { availabilityStatus });
  },

  updateMyAvailability: async (availabilityStatus) => {
    return await api.patch('/users/worker-availability', { availabilityStatus });
  },

  getAdminAnalytics: async () => {
    return await api.get('/users/admin/analytics');
  }
};

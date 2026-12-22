import api from './api';

export const complaintService = {
  // Check for duplicate complaint before submission
  checkDuplicate: async (data) => {
    return await api.post('/complaints/check-duplicate', data);
  },

  // Submit new complaint (accepts FormData for multiple images)
  createComplaint: async (formData) => {
    return await api.post('/complaints', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },

  // Get all complaints with query filters
  getComplaints: async (params) => {
    return await api.get('/complaints', { params });
  },

  // Get current user's complaints
  getMyComplaints: async (params) => {
    return await api.get('/complaints/my', { params });
  },

  // Get single complaint details
  getComplaintById: async (id) => {
    return await api.get(`/complaints/${id}`);
  },

  // Update status (accepts FormData if resolutionImages uploaded)
  updateStatus: async (id, data) => {
    if (data instanceof FormData) {
      return await api.patch(`/complaints/${id}/status`, data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    }
    return await api.patch(`/complaints/${id}/status`, data);
  },

  // Assign department and/or worker
  assignComplaint: async (id, data) => {
    return await api.patch(`/complaints/${id}/assign`, data);
  },

  // Toggle upvote
  toggleUpvote: async (id) => {
    return await api.post(`/complaints/${id}/upvote`);
  },

  // Reopen resolved complaint
  reopenComplaint: async (id, data) => {
    return await api.post(`/complaints/${id}/reopen`, data);
  },

  // Add internal departmental note
  addInternalNote: async (id, note) => {
    return await api.post(`/complaints/${id}/internal-notes`, { note });
  },

  // Platform stats
  getPlatformStats: async () => {
    return await api.get('/complaints/stats');
  },

  // Public transparency complaints (no auth required)
  getPublicComplaints: async (params) => {
    return await api.get('/complaints/public', { params });
  },

  // Update priority (Admin only)
  updatePriority: async (id, priority) => {
    return await api.patch(`/complaints/${id}/priority`, { priority });
  }
};

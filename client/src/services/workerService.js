import api from './api';

export const workerService = {
  // Get all workers with query filters (department, specialization, availabilityStatus, search)
  getWorkers: async (params) => {
    return await api.get('/workers', { params });
  },

  // Get next worker number and ID
  getNextWorkerNumber: async () => {
    return await api.get('/workers/next-number');
  },

  // Add new worker
  createWorker: async (data) => {
    return await api.post('/workers', data);
  },

  // Update worker details
  updateWorker: async (id, data) => {
    return await api.patch(`/workers/${id}`, data);
  },

  // Update availability status (AVAILABLE, ON SITE, ON LEAVE)
  updateAvailability: async (id, availabilityStatus) => {
    return await api.patch(`/workers/${id}/availability`, { availabilityStatus });
  },

  // Deactivate or remove worker
  deleteWorker: async (id) => {
    return await api.delete(`/workers/${id}`);
  }
};

import api from './api';

export const departmentService = {
  getAllDepartments: async (params) => {
    return await api.get('/departments', { params });
  },

  getDepartmentById: async (id) => {
    return await api.get(`/departments/${id}`);
  },

  createDepartment: async (data) => {
    return await api.post('/departments', data);
  }
};

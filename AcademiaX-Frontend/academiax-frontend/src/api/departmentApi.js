import axiosInstance from './axiosInstance';

export const departmentApi = {
  getAll: () => axiosInstance.get('/api/departments'),
  getById: (id) => axiosInstance.get(`/api/departments/${id}`),
  create: (payload) => axiosInstance.post('/api/departments', payload),
  update: (id, payload) => axiosInstance.put(`/api/departments/${id}`, payload),
  remove: (id) => axiosInstance.delete(`/api/departments/${id}`),
};

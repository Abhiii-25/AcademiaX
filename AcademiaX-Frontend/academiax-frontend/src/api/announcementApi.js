import axiosInstance from './axiosInstance';

export const announcementApi = {
  create: (payload) => axiosInstance.post('/api/announcements', payload),
  remove: (id) => axiosInstance.delete(`/api/announcements/${id}`),
  /** params: { departmentId } (optional) */
  getAll: (params = {}) => axiosInstance.get('/api/announcements', { params }),
};

import axiosInstance from './axiosInstance';

export const studentApi = {
  create: (payload) => axiosInstance.post('/api/students', payload),
  update: (id, payload) => axiosInstance.put(`/api/students/${id}`, payload),
  remove: (id) => axiosInstance.delete(`/api/students/${id}`),
  getById: (id) => axiosInstance.get(`/api/students/${id}`),
  getProgress: (id) => axiosInstance.get(`/api/students/${id}/progress`),
  /** params: { departmentId, year, semester } */
  filter: (params = {}) => axiosInstance.get('/api/students', { params }),

  // Student self-service
  getMyProfile: () => axiosInstance.get('/api/students/me'),
  getMyCourses: () => axiosInstance.get('/api/students/me/courses'),
  getMyProgress: () => axiosInstance.get('/api/students/me/progress'),
};

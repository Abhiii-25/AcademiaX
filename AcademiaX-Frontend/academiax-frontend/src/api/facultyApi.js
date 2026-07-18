import axiosInstance from './axiosInstance';

export const facultyApi = {
  create: (payload) => axiosInstance.post('/api/faculty', payload),
  update: (id, payload) => axiosInstance.put(`/api/faculty/${id}`, payload),
  remove: (id) => axiosInstance.delete(`/api/faculty/${id}`),
  getById: (id) => axiosInstance.get(`/api/faculty/${id}`),
  /** params: { departmentId } */
  filter: (params = {}) => axiosInstance.get('/api/faculty', { params }),

  // Faculty self-service
  getMyCourses: () => axiosInstance.get('/api/faculty/me/courses'),
  getMyStudents: () => axiosInstance.get('/api/faculty/me/students'),
};

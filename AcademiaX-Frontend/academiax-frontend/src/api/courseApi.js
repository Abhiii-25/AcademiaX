import axiosInstance from './axiosInstance';

export const courseApi = {
  create: (payload) => axiosInstance.post('/api/courses', payload),
  update: (id, payload) => axiosInstance.put(`/api/courses/${id}`, payload),
  remove: (id) => axiosInstance.delete(`/api/courses/${id}`),
  getById: (id) => axiosInstance.get(`/api/courses/${id}`),
  /** params: { departmentId, semester } */
  filter: (params = {}) => axiosInstance.get('/api/courses', { params }),

  // Course assignments (Faculty <-> Course)
  assignFaculty: (payload) => axiosInstance.post('/api/courses/assign-faculty', payload),
  removeAssignment: (assignmentId) => axiosInstance.delete(`/api/courses/assignments/${assignmentId}`),
  getAssignmentsByFaculty: (facultyId) => axiosInstance.get(`/api/courses/assignments/faculty/${facultyId}`),

  // Enrollments (Student <-> Course)
  enrollStudents: (payload) => axiosInstance.post('/api/courses/enroll-students', payload),
  removeEnrollment: (enrollmentId) => axiosInstance.delete(`/api/courses/enrollments/${enrollmentId}`),
  getEnrollmentsByCourse: (courseId) => axiosInstance.get(`/api/courses/${courseId}/enrollments`),
};

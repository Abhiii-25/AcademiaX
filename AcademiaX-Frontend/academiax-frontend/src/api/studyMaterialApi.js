import axiosInstance from './axiosInstance';

export const studyMaterialApi = {
  /**
   * requestPayload: { title, courseId, materialType, videoUrl? }
   * file: File object (omit for VIDEO_LINK)
   */
  upload: (requestPayload, file) => {
    const formData = new FormData();
    formData.append('request', new Blob([JSON.stringify(requestPayload)], { type: 'application/json' }));
    if (file) {
      formData.append('file', file);
    }
    return axiosInstance.post('/api/study-materials/upload', formData);
  },
  remove: (id) => axiosInstance.delete(`/api/study-materials/${id}`),
  getByCourse: (courseId) => axiosInstance.get(`/api/study-materials/course/${courseId}`),
  getMine: () => axiosInstance.get('/api/study-materials/me'),
};

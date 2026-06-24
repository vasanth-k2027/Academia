import axios from 'axios'

const api = axios.create({ baseURL: '/api', timeout: 10000 })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('apas_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

api.interceptors.response.use(
  res => res.data,
  err => Promise.reject(err.response?.data || err)
)

export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  signup: data => api.post('/auth/signup', data),
}

export const studentsAPI = {
  getAll: (params) => api.get('/students/', { params }),
  getById: id => api.get(`/students/${id}`),
  create: data => api.post('/students/', data),
  update: (id, data) => api.put(`/students/${id}`, data),
  delete: id => api.delete(`/students/${id}`),
  getStats: () => api.get('/students/stats'),

  // Attendance
  getAttendance: studentId => api.get(`/students/${studentId}/attendance`),
  addAttendance: (studentId, data) => api.post(`/students/${studentId}/attendance`, data),
  updateAttendance: (studentId, attId, data) => api.put(`/students/${studentId}/attendance/${attId}`, data),
  deleteAttendance: (studentId, attId) => api.delete(`/students/${studentId}/attendance/${attId}`),

  // Marks
  getMarks: studentId => api.get(`/students/${studentId}/marks`),
  addMarks: (studentId, data) => api.post(`/students/${studentId}/marks`, data),
  updateMarks: (studentId, markId, data) => api.put(`/students/${studentId}/marks/${markId}`, data),
  deleteMarks: (studentId, markId) => api.delete(`/students/${studentId}/marks/${markId}`),

  // Labs
  getLabs: studentId => api.get(`/students/${studentId}/labs`),
  addLab: (studentId, data) => api.post(`/students/${studentId}/labs`, data),
  updateLab: (studentId, labId, data) => api.put(`/students/${studentId}/labs/${labId}`, data),
  deleteLab: (studentId, labId) => api.delete(`/students/${studentId}/labs/${labId}`),

  // CGPA/SGPA
  getCGPA: studentId => api.get(`/students/${studentId}/cgpa`),
  addCGPA: (studentId, data) => api.post(`/students/${studentId}/cgpa`, data),
  updateCGPA: (studentId, cgpaId, data) => api.put(`/students/${studentId}/cgpa/${cgpaId}`, data),
  deleteCGPA: (studentId, cgpaId) => api.delete(`/students/${studentId}/cgpa/${cgpaId}`),

  // Placement
  getPlacement: studentId => api.get(`/students/${studentId}/placement`),
  updatePlacement: (studentId, data) => api.put(`/students/${studentId}/placement`, data),
}

export const attendanceAPI = {
  getRecords: params => api.get('/attendance/', { params }),
  record: data => api.post('/attendance/', data),
  getSummary: id => api.get(`/attendance/summary/${id}`),
  getTrends: () => api.get('/attendance/trends'),
}

export const marksAPI = {
  getRecords: params => api.get('/marks/', { params }),
  add: data => api.post('/marks/', data),
  update: (id, data) => api.put(`/marks/${id}`, data),
  getCGPA: id => api.get(`/marks/cgpa/${id}`),
  getSubjectPerformance: () => api.get('/marks/subject-performance'),
  getGradeDistribution: () => api.get('/marks/grade-distribution'),
}

export const analyticsAPI = {
  getDashboard: () => api.get('/analytics/dashboard'),
  getRankings: () => api.get('/analytics/rankings'),
  getWeakSubjects: () => api.get('/analytics/weak-subjects'),
  getHeatmap: () => api.get('/analytics/heatmap'),
}

export const predictionsAPI = {
  getRisk: id => api.get(`/predictions/risk/${id}`),
  getRiskOverview: () => api.get('/predictions/risk-overview'),
  getPlacementReadiness: id => api.get(`/predictions/placement-readiness/${id}`),
  getRecommendations: id => api.get(`/predictions/recommendations/${id}`),
}

export const reportsAPI = {
  getStudentReport: id => api.get(`/reports/student/${id}`),
  getAttendanceReport: () => api.get('/reports/attendance-report'),
  getSemesterReport: () => api.get('/reports/semester-report'),
  getPlacementReport: () => api.get('/reports/placement-report'),
}

export default api

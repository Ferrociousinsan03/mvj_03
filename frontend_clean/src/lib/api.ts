import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

const API_URL = process.env.API_URL || 'https://examguard-backend-c30d.onrender.com/api';

const api = axios.create({
  baseURL: API_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('examguard_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('examguard_token');
      localStorage.removeItem('examguard_user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;

export const apiEndpoints = {
  auth: {
    login: '/auth/login',
    logout: '/auth/logout',
    me: '/auth/me',
    refresh: '/auth/refresh',
  },
  institutions: {
    list: '/institutions',
    get: (id: string) => `/institutions/${id}`,
    create: '/institutions',
    update: (id: string) => `/institutions/${id}`,
    delete: (id: string) => `/institutions/${id}`,
  },
  examCentres: {
    list: '/exam-centres',
    get: (id: string) => `/exam-centres/${id}`,
    create: '/exam-centres',
    update: (id: string) => `/exam-centres/${id}`,
    delete: (id: string) => `/exam-centres/${id}`,
  },
  subjects: {
    list: '/subjects',
    get: (id: string) => `/subjects/${id}`,
    create: '/subjects',
    update: (id: string) => `/subjects/${id}`,
    delete: (id: string) => `/subjects/${id}`,
    topics: (subjectId: string) => `/subjects/${subjectId}/topics`,
  },
  topics: {
    list: '/topics',
    get: (id: string) => `/topics/${id}`,
    create: '/topics',
    update: (id: string) => `/topics/${id}`,
    delete: (id: string) => `/topics/${id}`,
  },
  questions: {
    list: '/questions',
    get: (id: string) => `/questions/${id}`,
    create: '/questions',
    update: (id: string) => `/questions/${id}`,
    delete: (id: string) => `/questions/${id}`,
    bulkCreate: '/questions/bulk',
    history: (id: string) => `/questions/${id}/history`,
    duplicateCheck: '/questions/duplicate-check',
  },
  exams: {
    list: '/exams',
    get: (id: string) => `/exams/${id}`,
    create: '/exams',
    update: (id: string) => `/exams/${id}`,
    delete: (id: string) => `/exams/${id}`,
    generatePaper: (id: string) => `/exams/${id}/generate-paper`,
    scheduleDistribution: (id: string) => `/exams/${id}/schedule`,
  },
  papers: {
    list: '/papers',
    get: (id: string) => `/papers/${id}`,
    create: '/papers',
    update: (id: string) => `/papers/${id}`,
    delete: (id: string) => `/papers/${id}`,
    approve: (id: string) => `/papers/${id}/approve`,
    reject: (id: string) => `/papers/${id}/reject`,
    release: (id: string) => `/papers/${id}/release`,
    downloadPdf: (id: string) => `/papers/${id}/pdf`,
    approvals: (id: string) => `/papers/${id}/approvals`,
  },
  approvals: {
    list: '/approvals',
    get: (id: string) => `/approvals/${id}`,
    submit: (id: string) => `/approvals/${id}/submit`,
  },
  distributions: {
    list: '/distributions',
    get: (id: string) => `/distributions/${id}`,
    create: '/distributions',
    assign: '/distributions/assign',
    download: (id: string) => `/distributions/${id}/download`,
    verify: (id: string) => `/distributions/${id}/verify`,
  },
  verification: {
    offline: '/verification/offline',
    sync: '/verification/sync',
    records: '/verification/records',
  },
  investigations: {
    list: '/investigations',
    get: (id: string) => `/investigations/${id}`,
    create: '/investigations',
    update: (id: string) => `/investigations/${id}`,
    delete: (id: string) => `/investigations/${id}`,
    matches: (id: string) => `/investigations/${id}/matches`,
    uploadEvidence: (id: string) => `/investigations/${id}/evidence`,
    analyze: (id: string) => `/investigations/${id}/analyze`,
  },
  auditLogs: {
    list: '/audit-logs',
    export: '/audit-logs/export',
  },
  notifications: {
    list: '/notifications',
    markRead: (id: string) => `/notifications/${id}/read`,
    markAllRead: '/notifications/read-all',
    unreadCount: '/notifications/unread-count',
  },
  dashboard: {
    stats: '/dashboard/stats',
    recentActivity: '/dashboard/recent-activity',
  },
};
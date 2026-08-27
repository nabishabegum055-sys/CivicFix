import axios from 'axios';
import { User, Issue, Comment, IssueHistory, NotificationItem, Department } from '../types';

const API_BASE = '/api';

export const api = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercept requests to inject JWT
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('civicfix_token');
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth APIs
export const authApi = {
  login: (data: any) => api.post<{ token: string; user: User }>('/auth/login', data),
  register: (data: any) => api.post<{ token: string; user: User }>('/auth/register', data),
  getMe: () => api.get<{ user: User }>('/auth/me'),
  updateProfile: (data: any) => api.put<{ user: User }>('/auth/profile', data),
};

// Issue APIs
export const issueApi = {
  getIssues: (params?: {
    status?: string;
    category?: string;
    priority?: string;
    search?: string;
    reportedBy?: string;
    assignedDepartment?: string;
    assignedOfficer?: string;
    sortBy?: string;
    limit?: number;
    skip?: number;
  }) => api.get<{ issues: Issue[]; total: number }>('/issues', { params }),

  getIssueById: (id: string) =>
    api.get<{ issue: Issue; comments: Comment[]; histories: IssueHistory[] }>(`/issues/${id}`),

  createIssue: (data: any) => api.post<{ message: string; issue: Issue }>('/issues', data),

  checkNearbyDuplicates: (lat: number, lon: number, category?: string, radius?: number) =>
    api.get<{ count: number; hasDuplicates: boolean; duplicates: (Issue & { distanceMeters: number; isCategoryMatch: boolean })[] }>('/issues/nearby', {
      params: { lat, lon, category, radius },
    }),

  toggleUpvote: (id: string) => api.post<{ upvoted: boolean; count: number; priorityScore: number }>(`/issues/${id}/upvote`),

  toggleFollow: (id: string) => api.post<{ following: boolean; count: number }>(`/issues/${id}/follow`),

  addComment: (id: string, content: string) => api.post<{ comment: Comment }>(`/issues/${id}/comments`, { content }),
};

// AI APIs
export const aiApi = {
  analyze: (data: { title?: string; description?: string; category?: string; imageBase64?: string }) =>
    api.post<{
      success: boolean;
      analysis: {
        suggestedCategory: string;
        suggestedTitle: string;
        severity: 'Low' | 'Medium' | 'High' | 'Critical';
        priority: 'Low' | 'Medium' | 'High' | 'Critical';
        priorityScore: number;
        suggestedDepartment: string;
        summary: string;
        safetyRisk: boolean;
        confidence: number;
      };
    }>('/ai/analyze', data),
};

// Notification APIs
export const notificationApi = {
  getNotifications: () => api.get<{ notifications: NotificationItem[]; unreadCount: number }>('/notifications'),
  markAsRead: (id: string) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/read-all'),
};

// Admin APIs
export const adminApi = {
  getAnalytics: () => api.get<any>('/admin/analytics'),
  verifyIssue: (id: string, data: { priority?: string; priorityScore?: number; adminNotes?: string }) =>
    api.put<{ issue: Issue }>(`/admin/issues/${id}/verify`, data),
  rejectIssue: (id: string, data: { rejectionReason: string }) =>
    api.put<{ issue: Issue }>(`/admin/issues/${id}/reject`, data),
  assignIssue: (id: string, data: { department: string; officerId?: string; priority?: string; adminNotes?: string }) =>
    api.put<{ issue: Issue }>(`/admin/issues/${id}/assign`, data),
  resolveIssue: (id: string, data: { resolutionNotes: string; resolutionImages?: string[] }) =>
    api.put<{ issue: Issue }>(`/admin/issues/${id}/resolve`, data),
  getUsers: () => api.get<{ users: User[] }>('/admin/users'),
  updateUserRole: (id: string, data: { role?: string; department?: string }) =>
    api.put<{ user: User }>(`/admin/users/${id}/role`, data),
  getDepartments: () => api.get<{ departments: Department[] }>('/admin/departments'),
  createDepartment: (data: any) => api.post<{ department: Department }>('/admin/departments', data),
};

// Officer APIs
export const officerApi = {
  getIssues: (params?: { status?: string }) =>
    api.get<{
      issues: Issue[];
      total: number;
      assignedCount: number;
      inProgressCount: number;
      resolvedCount: number;
    }>('/officer/issues', { params }),
  startWork: (id: string, progressNotes?: string) =>
    api.put<{ issue: Issue }>(`/officer/issues/${id}/start`, { progressNotes }),
  resolveIssue: (id: string, data: { resolutionNotes: string; resolutionImages?: string[] }) =>
    api.put<{ issue: Issue }>(`/officer/issues/${id}/resolve`, data),
};

// Seed reset
export const seedApi = {
  reset: () => api.post('/seed/reset'),
};

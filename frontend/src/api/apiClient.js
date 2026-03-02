/**
 * apiClient.js — Axios instance with base URL and all API calls.
 * All backend calls go through this file for centralized error handling.
 */
import axios from 'axios';

const api = axios.create({
    baseURL: '/api',
    timeout: 15000,
    headers: { 'Content-Type': 'application/json' },
});

// ── Projects ────────────────────────────────────────────────
export const createProject = (data) => api.post('/projects', data);
export const getProjects = () => api.get('/projects');
export const getProject = (id) => api.get(`/projects/${id}`);
export const updateProject = (id, data) => api.put(`/projects/${id}`, data);
export const deleteProject = (id) => api.delete(`/projects/${id}`);

// ── Tech Stacks ──────────────────────────────────────────────
export const createStack = (projectId, data) => api.post(`/projects/${projectId}/stacks`, data);
export const getStacks = (projectId) => api.get(`/projects/${projectId}/stacks`);
export const updateStack = (projectId, stackId, data) => api.put(`/projects/${projectId}/stacks/${stackId}`, data);
export const deleteStack = (projectId, stackId) => api.delete(`/projects/${projectId}/stacks/${stackId}`);

// ── Criteria ─────────────────────────────────────────────────
export const createCriterion = (projectId, data) => api.post(`/projects/${projectId}/criteria`, data);
export const getCriteria = (projectId) => api.get(`/projects/${projectId}/criteria`);
export const updateCriterion = (projectId, cId, data) => api.put(`/projects/${projectId}/criteria/${cId}`, data);
export const deleteCriterion = (projectId, cId) => api.delete(`/projects/${projectId}/criteria/${cId}`);

// ── Decisions ────────────────────────────────────────────────
export const runDecision = (projectId) => api.post(`/projects/${projectId}/decide`);
export const runSensitivity = (projectId, data) => api.post(`/projects/${projectId}/sensitivity`, data);
export const getDecisions = (projectId) => api.get(`/projects/${projectId}/decisions`);

// ── Export ───────────────────────────────────────────────────
export const exportDecision = (projectId) =>
    api.get(`/projects/${projectId}/export`, { responseType: 'blob' });

export default api;

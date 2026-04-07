const BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const req = async (path, options = {}) => {
  const token = localStorage.getItem('taskora_token');
  const res = await fetch(`${BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers },
    ...options
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
};

export const api = {
  login: (body) => req('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  register: (body) => req('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  me: () => req('/auth/me'),
  updateProfile: (body) => req('/auth/profile', { method: 'PUT', body: JSON.stringify(body) }),
  getStats: () => req('/stats'),
  getActivities: () => req('/activities'),
  getProjects: () => req('/projects'),
  createProject: (body) => req('/projects', { method: 'POST', body: JSON.stringify(body) }),
  updateProject: (id, body) => req(`/projects/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteProject: (id) => req(`/projects/${id}`, { method: 'DELETE' }),
  getTasks: (params = '') => req(`/tasks${params}`),
  createTask: (body) => req('/tasks', { method: 'POST', body: JSON.stringify(body) }),
  updateTask: (id, body) => req(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteTask: (id) => req(`/tasks/${id}`, { method: 'DELETE' }),
  getContacts: () => req('/contacts'),
  createContact: (body) => req('/contacts', { method: 'POST', body: JSON.stringify(body) }),
  updateContact: (id, body) => req(`/contacts/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteContact: (id) => req(`/contacts/${id}`, { method: 'DELETE' }),
  getMembers: () => req('/members'),
  getUsers: () => req('/users'),
  getPendingUsers: () => req('/pending-users'),
  markUserAssigned: (id) => req(`/users/${id}/assign`, { method: 'PUT' }),
  deleteUser: (id) => req(`/users/${id}`, { method: 'DELETE' }),
  getMessages: () => req('/messages'),
  sendMessage: (body) => req('/messages', { method: 'POST', body: JSON.stringify(body) }),
  broadcastMessage: (body) => req('/messages/broadcast', { method: 'POST', body: JSON.stringify(body) }),
  updateMemberProgress: (id, body) => req(`/projects/${id}/member-progress`, { method: 'PUT', body: JSON.stringify(body) }),
  getMeetings: () => req('/meetings'),
  createMeeting: (body) => req('/meetings', { method: 'POST', body: JSON.stringify(body) }),
  updateMeeting: (id, body) => req(`/meetings/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteMeeting: (id) => req(`/meetings/${id}`, { method: 'DELETE' }),
  getCalendarEvents: () => req('/calendar-events'),
  createCalendarEvent: (body) => req('/calendar-events', { method: 'POST', body: JSON.stringify(body) }),
  deleteCalendarEvent: (id) => req(`/calendar-events/${id}`, { method: 'DELETE' }),
  getNotifications: () => req('/notifications'),
  markNotificationRead: (id) => req(`/notifications/${id}/read`, { method: 'PUT' }),
  markAllNotificationsRead: () => req('/notifications/read-all', { method: 'PUT' }),
};

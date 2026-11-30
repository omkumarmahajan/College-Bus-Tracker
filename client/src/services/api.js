const isDeployed = typeof window !== 'undefined' && 
  window.location.hostname !== 'localhost' && 
  window.location.hostname !== '127.0.0.1';

const API_BASE = import.meta.env.VITE_API_URL || (isDeployed ? '/api' : 'http://localhost:5000/api');

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('cbt_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
};

export const api = {
  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  register: (userData) => request('/auth/register', { method: 'POST', body: JSON.stringify(userData) }),
  getMe: () => request('/auth/me'),
  updateProfile: (profileData) => request('/auth/profile', { method: 'PUT', body: JSON.stringify(profileData) }),
  getUsers: () => request('/auth/users'),
  createUser: (userData) => request('/auth/users', { method: 'POST', body: JSON.stringify(userData) }),
  deleteUser: (id) => request(`/auth/users/${id}`, { method: 'DELETE' }),

  // Buses
  getBuses: () => request('/buses'),
  getBus: (id) => request(`/buses/${id}`),
  createBus: (busData) => request('/buses', { method: 'POST', body: JSON.stringify(busData) }),
  updateBus: (id, busData) => request(`/buses/${id}`, { method: 'PUT', body: JSON.stringify(busData) }),
  deleteBus: (id) => request(`/buses/${id}`, { method: 'DELETE' }),

  // Driver Trip Actions
  startTrip: (id) => request(`/buses/${id}/start-trip`, { method: 'POST' }),
  advanceStop: (id) => request(`/buses/${id}/advance-stop`, { method: 'POST' }),
  reportDelay: (id, delayData) => request(`/buses/${id}/report-delay`, { method: 'POST', body: JSON.stringify(delayData) }),
  endTrip: (id) => request(`/buses/${id}/end-trip`, { method: 'POST' }),
  updateOccupancy: (id, occupancy) => request(`/buses/${id}/occupancy`, { method: 'PUT', body: JSON.stringify({ currentOccupancy: occupancy }) }),

  // Routes
  getRoutes: () => request('/routes'),
  getRoute: (id) => request(`/routes/${id}`),
  createRoute: (routeData) => request('/routes', { method: 'POST', body: JSON.stringify(routeData) }),
  updateRoute: (id, routeData) => request(`/routes/${id}`, { method: 'PUT', body: JSON.stringify(routeData) }),
  deleteRoute: (id) => request(`/routes/${id}`, { method: 'DELETE' }),

  // Stops
  getStops: () => request('/stops'),
  createStop: (stopData) => request('/stops', { method: 'POST', body: JSON.stringify(stopData) }),
  updateStop: (id, stopData) => request(`/stops/${id}`, { method: 'PUT', body: JSON.stringify(stopData) }),
  deleteStop: (id) => request(`/stops/${id}`, { method: 'DELETE' }),

  // Schedules
  getSchedules: () => request('/schedules'),
  createSchedule: (scheduleData) => request('/schedules', { method: 'POST', body: JSON.stringify(scheduleData) }),
  updateSchedule: (id, scheduleData) => request(`/schedules/${id}`, { method: 'PUT', body: JSON.stringify(scheduleData) }),
  deleteSchedule: (id) => request(`/schedules/${id}`, { method: 'DELETE' }),

  // Announcements
  getAnnouncements: () => request('/announcements'),
  createAnnouncement: (announcementData) => request('/announcements', { method: 'POST', body: JSON.stringify(announcementData) }),
  deleteAnnouncement: (id) => request(`/announcements/${id}`, { method: 'DELETE' }),

  // Stats & Health
  getStats: () => request('/stats'),
  resetDemo: () => request('/stats/reset-demo', { method: 'POST' }),
  getHealth: () => request('/health'),
};

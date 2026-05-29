import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('nearbybites_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const registerUser = (payload) => api.post('/auth/register', payload);
export const loginUser = (payload) => api.post('/auth/login', payload);
export const fetchProfile = () => api.get('/auth/profile');
export const fetchDashboardStats = () => api.get('/auth/dashboard');
export const fetchNearby = (params) => api.get('/restaurants', { params });
export const fetchRestaurant = (id) => api.get(`/restaurants/${id}`);
export const postReview = (id, payload) => api.post(`/restaurants/${id}/reviews`, payload);
export const bookTable = (id, payload) => api.post(`/restaurants/${id}/book`, payload);
export const fetchFavorites = () => api.get('/auth/favorites');
export const toggleFavoriteRestaurant = (id) => api.post(`/auth/favorites/${id}`);
export const fetchAdminStats = () => api.get('/admin/stats');
export const fetchAdminUsers = () => api.get('/admin/users');
export const createAdminOwner = (payload) => api.post('/admin/users', payload);
export const approveAdminUser = (id) => api.put(`/admin/users/${id}/approve`);
export const blockAdminUser = (id, active) => api.put(`/admin/users/${id}/block`, { active });
export const fetchAdminRestaurants = () => api.get('/admin/restaurants');
export const createAdminRestaurant = (payload) => api.post('/admin/restaurants', payload);
export const updateAdminRestaurant = (id, payload) => api.put(`/admin/restaurants/${id}`, payload);
export const approveAdminRestaurant = (id, approved) => api.put(`/admin/restaurants/${id}/approve`, { approved });
export const toggleAdminRestaurant = (id, active) => api.put(`/admin/restaurants/${id}/active`, { active });
export const createOwnerRestaurant = (payload) => api.post('/owner/restaurant', payload);
export const fetchOwnerRestaurant = () => api.get('/owner/restaurant');
export const updateOwnerRestaurant = (payload) => api.put('/owner/restaurant', payload);
export const addOwnerMenuItem = (payload) => api.post('/owner/restaurant/menu', payload);
export const fetchOwnerBookings = () => api.get('/owner/bookings');

export default api;

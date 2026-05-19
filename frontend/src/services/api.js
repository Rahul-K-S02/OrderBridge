import axios from 'axios';
const API_BASE = 'http://localhost:8080/api';
const api = axios.create({ baseURL: API_BASE });
api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
};
export const productAPI = {
  getAll: () => api.get('/products'),
  getById: (id) => api.get(`/products/${id}`),
  getByCategory: (cat) => api.get(`/products/category/${cat}`),
  search: (name) => api.get(`/products/search?name=${name}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.put(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};
export const orderAPI = {
  create: (data) => api.post('/orders', data),
  getMyOrders: () => api.get('/orders/my'),
  getAll: () => api.get('/orders'),
  updateStatus: (id, status) => api.put(`/orders/${id}/status?status=${status}`),
};
export const recommendAPI = {
  byCategory: (cat) => api.get(`/recommendations/${cat}`),
  similar: (productId) => api.post('/recommendations/similar', { product_id: productId }),
};
export default api;

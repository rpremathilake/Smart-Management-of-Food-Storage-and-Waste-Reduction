import axios from 'axios';

// One Axios instance keeps the API address in one place.
const api = axios.create({ baseURL: 'http://localhost:5000/api' });

// Attach the saved login token to private requests.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('foodToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;

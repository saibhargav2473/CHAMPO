import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.DEV
    ? 'http://localhost:5000/api'
    : 'https://champo-api-2026.onrender.com/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// attach token automatically
API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default API;

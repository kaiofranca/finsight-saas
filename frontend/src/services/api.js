import axios from 'axios';

// A URL da API é obtida pelas variáveis de ambiente do Vite
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:4000',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para adicionar o token JWT nas requisições, se existir
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('finsight_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor opcional para lidar com respostas de erro globais (ex: 401)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // Poderia redirecionar para o login aqui
      localStorage.removeItem('finsight_token');
    }
    return Promise.reject(error);
  }
);

export default api;

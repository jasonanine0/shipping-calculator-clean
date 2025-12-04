import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
apiClient.interceptors.request.use(
  (config) => {
    console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      console.error('API Error:', error.response.data);
    } else if (error.request) {
      console.error('Network Error:', error.message);
    }
    return Promise.reject(error);
  }
);

const api = {
  // Product endpoints
  parseProduct: (url) => {
    return apiClient.post('/products/parse', { url });
  },

  extractASIN: (url) => {
    return apiClient.get('/products/asin', { params: { url } });
  },

  calculateDimensionalWeight: (dimensions) => {
    return apiClient.post('/products/dimensional-weight', dimensions);
  },

  // Shipping endpoints
  getShippingQuotes: (data) => {
    return apiClient.post('/shipping/quotes', data);
  },

  calculateProviderRate: (provider, data) => {
    return apiClient.post(`/shipping/calculate/${provider}`, data);
  },

  calculateCustoms: (data) => {
    return apiClient.post('/shipping/customs', data);
  },

  getProviders: () => {
    return apiClient.get('/shipping/providers');
  },

  // Exchange rate endpoints
  getExchangeRate: () => {
    return apiClient.get('/exchange/rate');
  },

  convertCurrency: (data) => {
    return apiClient.post('/exchange/convert', data);
  },
};

export default api;

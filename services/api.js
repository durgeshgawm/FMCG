import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Base URL for the API - Update this to your backend URL
const BASE_URL = 'http://10.0.2.2:5000/api'; // For Android emulator
// const BASE_URL = 'http://localhost:5000/api'; // For iOS simulator
// const BASE_URL = 'http://YOUR_IP_ADDRESS:5000/api'; // For physical device

// Create axios instance
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const token = await AsyncStorage.getItem('authToken');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, clear storage
      await AsyncStorage.multiRemove(['authToken', 'userRole', 'userData']);
    }
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  register: (userData) => api.post('/auth/register', userData),
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/me'),
};

// Product API calls
export const productAPI = {
  getAll: (params = {}) => api.get('/products', { params }),
  getById: (id) => api.get(`/products/${id}`),
  create: (productData) => api.post('/products', productData),
  update: (id, productData) => api.patch(`/products/${id}`, productData),
  delete: (id) => api.delete(`/products/${id}`),
  getCategories: () => api.get('/products/categories/list'),
};

// Order API calls
export const orderAPI = {
  create: (orderData) => api.post('/orders', orderData),
  getUserOrders: (userId) => api.get(`/orders/user/${userId}`),
  getAll: (params = {}) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, status) => api.patch(`/orders/status/${id}`, { status }),
  updatePayment: (id, paymentStatus) => api.patch(`/orders/payment/${id}`, { paymentStatus }),
  updateTracking: (id, trackingData) => api.patch(`/orders/tracking/${id}`, trackingData),
};

// Storage utilities
export const storage = {
  setAuthData: async (token, role, userData) => {
    try {
      await AsyncStorage.multiSet([
        ['authToken', token],
        ['userRole', role],
        ['userData', JSON.stringify(userData)],
      ]);
    } catch (error) {
      console.error('Error saving auth data:', error);
      throw error;
    }
  },

  getAuthData: async () => {
    try {
      const [token, role, userData] = await AsyncStorage.multiGet([
        'authToken',
        'userRole',
        'userData',
      ]);
      
      return {
        token: token[1],
        role: role[1],
        userData: userData[1] ? JSON.parse(userData[1]) : null,
      };
    } catch (error) {
      console.error('Error getting auth data:', error);
      return { token: null, role: null, userData: null };
    }
  },

  clearAuthData: async () => {
    try {
      await AsyncStorage.multiRemove(['authToken', 'userRole', 'userData']);
    } catch (error) {
      console.error('Error clearing auth data:', error);
      throw error;
    }
  },

  setCartData: async (cartItems) => {
    try {
      await AsyncStorage.setItem('cartItems', JSON.stringify(cartItems));
    } catch (error) {
      console.error('Error saving cart data:', error);
      throw error;
    }
  },

  getCartData: async () => {
    try {
      const cartData = await AsyncStorage.getItem('cartItems');
      return cartData ? JSON.parse(cartData) : [];
    } catch (error) {
      console.error('Error getting cart data:', error);
      return [];
    }
  },

  clearCartData: async () => {
    try {
      await AsyncStorage.removeItem('cartItems');
    } catch (error) {
      console.error('Error clearing cart data:', error);
      throw error;
    }
  },
};

export default api;

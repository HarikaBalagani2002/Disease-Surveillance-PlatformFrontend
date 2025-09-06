import api from './api';

export const userService = {
  // Login user
  login: async (credentials) => {
    const response = await api.post('/users/login', credentials);
    return response.data;
  },

  // Register user
  register: async (userData) => {
    const response = await api.post('/users/register', userData);
    return response.data;
  },

  // Get all users
  getAllUsers: async () => {
    const response = await api.get('/users/all');
    return response.data;
  },

  // Validate token
  validateToken: async (token) => {
    const response = await api.post('/users/validate-token', { token });
    return response.data;
  },

  // Logout (clear local storage)
  logout: () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('accessLevel');
  }
};

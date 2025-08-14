import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

// Set up axios interceptor to handle auth errors
axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      localStorage.removeItem('auth_token');
      delete axios.defaults.headers.common['Authorization'];
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

// Posts API
export const postsAPI = {
  getPosts: async (skip = 0, limit = 20) => {
    const response = await axios.get(`${API}/posts?skip=${skip}&limit=${limit}`);
    return response.data;
  },

  createPost: async (postData) => {
    const response = await axios.post(`${API}/posts`, postData);
    return response.data;
  },

  likePost: async (postId) => {
    const response = await axios.post(`${API}/posts/${postId}/like`);
    return response.data;
  },

  repost: async (postId) => {
    const response = await axios.post(`${API}/posts/${postId}/repost`);
    return response.data;
  },

  zapPost: async (postId, amount) => {
    const response = await axios.post(`${API}/posts/${postId}/zap`, { amount });
    return response.data;
  }
};

// Users API
export const usersAPI = {
  getProfile: async (username) => {
    const response = await axios.get(`${API}/users/${username}`);
    return response.data;
  },

  recordBurn: async (amount, txHash = null) => {
    const response = await axios.post(`${API}/users/burn`, { amount, tx_hash: txHash });
    return response.data;
  },

  getLeaderboard: async (limit = 10) => {
    const response = await axios.get(`${API}/users/leaderboard?limit=${limit}`);
    return response.data;
  }
};

// Notifications API
export const notificationsAPI = {
  getNotifications: async (skip = 0, limit = 20) => {
    const response = await axios.get(`${API}/notifications?skip=${skip}&limit=${limit}`);
    return response.data;
  }
};

// Trending API
export const trendingAPI = {
  getTrendingTopics: async (limit = 10) => {
    const response = await axios.get(`${API}/trending/topics?limit=${limit}`);
    return response.data;
  }
};

export default {
  posts: postsAPI,
  users: usersAPI,
  notifications: notificationsAPI,
  trending: trendingAPI
};
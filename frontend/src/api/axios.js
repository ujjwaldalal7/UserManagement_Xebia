/**
 * axios.js
 * 
 * Centralized configuration for the Axios HTTP client.
 * This file sets up the base connection to the Node.js backend and 
 * automatically intercepts requests to attach authorization tokens.
 */

import axios from 'axios';

// Create an Axios instance with base URL and default configurations.
// Uses VITE_API_URL environment variable if present, falling back to localhost during local dev.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

/**
 * Request Interceptor
 * This middleware runs before EVERY request is sent from the frontend to the backend.
 * Its purpose is to check for a JWT token (Admin or User) in localStorage,
 * and if found, seamlessly attach it to the `Authorization: Bearer <token>` header.
 * This saves us from manually passing the token in every single API call.
 */
api.interceptors.request.use(
  (config) => {
    // Try to get the admin token first. If not found, try the user token.
    const token = localStorage.getItem('adminToken') || localStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

/**
 * Response Interceptor
 * Runs when a response is received from the backend, BEFORE the component code processes it.
 * This is the ideal place to globally handle errors like 401 Unauthorized 
 * (e.g., automatically logging the user out if their token expires).
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // We could add global redirect logic here if error.response.status === 401
    return Promise.reject(error);
  }
);

export default api;

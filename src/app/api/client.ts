import axios from 'axios';

// Same-origin API: in production this is served by the demo serverless
// function in /api (see README "Live demo"). For local development with
// the Express backend in IWMS-backend, point this to http://localhost:5000/api
const API_BASE_URL = '/api';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add a request interceptor to include the JWT token
apiClient.interceptors.request.use(
  (config) => {
    const session = localStorage.getItem('iwms_auth_session');
    if (session) {
      try {
        const { token } = JSON.parse(session);
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (error) {
        console.error('Error parsing auth session', error);
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Add a response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('iwms_auth_session');
    }
    return Promise.reject(error);
  }
);

export default apiClient;

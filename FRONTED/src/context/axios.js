import axios from 'axios';

const axiosInstance = axios.create({
  baseURL: 'http://localhost:8086',
  withCredentials: true,              // Sends HttpOnly refresh cookie + XSRF-TOKEN cookie automatically
  headers: { 'Content-Type': 'application/json' },
});

// Axios reads XSRF-TOKEN cookie and sends it as X-XSRF-TOKEN header automatically
axiosInstance.defaults.xsrfCookieName = 'XSRF-TOKEN';
axiosInstance.defaults.xsrfHeaderName = 'X-XSRF-TOKEN';

export default axiosInstance;

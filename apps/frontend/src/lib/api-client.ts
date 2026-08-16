import axios from "axios";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  withCredentials: true, // Important for cookies
});

// Interceptor to handle transparent token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        // Attempt to refresh the token using the HTTP-only cookie
        const { data } = await axios.post(
          `${apiClient.defaults.baseURL}/auth/refresh`,
          {},
          { withCredentials: true }
        );
        
        // Update the access token for future requests if we are storing it in memory or headers
        // For this setup, we actually don't pass the access token in headers directly here yet,
        // but we would if we decided to use Bearer tokens instead of cookies.
        // As per the plan, access token is used as Bearer token.
        
        const token = data.data.accessToken;
        
        // Update current request and retry
        originalRequest.headers.Authorization = `Bearer ${token}`;
        
        // Also update default headers for future requests
        apiClient.defaults.headers.common.Authorization = `Bearer ${token}`;
        
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed, user needs to login again
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  }
);

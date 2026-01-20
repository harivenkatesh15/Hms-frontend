import axios from 'axios';

// 1. Create the Axios instance
const apiClient = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL, // Reads from .env
    headers: {
        'Content-Type': 'application/json',
    },
});

// 2. Request Interceptor (Attaches Token)
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token'); 
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// 3. Response Interceptor (The Auto-Logout Logic)
apiClient.interceptors.response.use(
    (response) => response, // Return successful responses as is
    (error) => {
        // Check if the error is 401 (Unauthorized)
        if (error.response && error.response.status === 401) {
            console.warn("Session expired or unauthorized. Logging out...");
            
            // A. Clear the stored data
            localStorage.removeItem('token');
            localStorage.removeItem('userRole'); // If you store roles, clear them too
            localStorage.removeItem('userId');   // If you store IDs, clear them too

            // B. Force redirect to Login Page
            // We use window.location because we are outside a React Component
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default apiClient;
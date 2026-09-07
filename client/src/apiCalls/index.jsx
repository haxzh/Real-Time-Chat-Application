import axios from "axios";

export const url = process.env.REACT_APP_API_URL || "http://localhost:5000";

export const axiosInstance = axios.create({
    baseURL: url
});

// Request interceptor to attach JWT token dynamically on every request
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);
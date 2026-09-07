import { axiosInstance } from './index';

export const signupUser = async (user) => {
    try {
        const response = await axiosInstance.post("/api/auth/signup", user);
        return response.data;
    } catch (error) {
        return error.response?.data || { success: false, message: error.message || "Signup failed" };
    }
};

export const loginUser = async (user) => {
    try {
        const response = await axiosInstance.post("/api/auth/login", user);
        return response.data;
    } catch (error) {
        return error.response?.data || { success: false, message: error.message || "Login failed" };
    }
};
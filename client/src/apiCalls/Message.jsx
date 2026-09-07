import { axiosInstance } from './index';

export const createNewMessage = async (message) => {
  try {
    const response = await axiosInstance.post('/api/message/new-message', message);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message || "Failed to send message" };
  }
};

export const getAllMessages = async (chatId) => {
  try {
    const response = await axiosInstance.get(`/api/message/get-all-message/${chatId}`);
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message || "Failed to fetch messages" };
  }
};
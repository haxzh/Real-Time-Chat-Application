import { axiosInstance } from './index';

export const getAllChats = async () => {
    try {
        const response = await axiosInstance.get('/api/chat/get-all-chats');
        return response.data;
    } catch (error) {
        return error.response?.data || { success: false, message: error.message || "Failed to fetch chats" };
    }
};

export const createNewChat = async (members) => {
    try {
        const response = await axiosInstance.post('/api/chat/create-new-chat', { members });
        return response.data;
    } catch (error) {
        return error.response?.data || { success: false, message: error.message || "Failed to create chat" };
    }
};

export const clearUnreadMessageCount = async (chatId) => {
    try {
        const response = await axiosInstance.post('/api/chat/clear-unread-messages', { chatId });
        return response.data;
    } catch (error) {
        return error.response?.data || { success: false, message: error.message || "Failed to clear unread messages" };
    }
};
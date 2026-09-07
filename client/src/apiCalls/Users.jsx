import { axiosInstance } from "./index";

export async function getLoggedUser() {
  try {
    const response = await axiosInstance.get("/api/user/get-logged-user");
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message || "Failed to fetch logged-in user" };
  }
}

export async function getAllUsers() {
  try {
    const response = await axiosInstance.get("/api/user/get-all-user");
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message || "Failed to fetch users" };
  }
}

export const uploadProfilePic = async (userId, image) => {
  try {
    const response = await axiosInstance.post(
      "/api/user/upload-profile-pic",
      { userId, image }
    );
    return response.data;
  } catch (error) {
    return error.response?.data || { success: false, message: error.message || "Failed to upload profile picture" };
  }
};
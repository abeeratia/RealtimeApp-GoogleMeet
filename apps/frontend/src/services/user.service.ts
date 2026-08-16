import { apiClient } from "../lib/api-client";
import { UpdateProfileData, ChangePasswordData, AuthResponse } from "@google-meat/shared";

export const userService = {
  async updateProfile(data: UpdateProfileData): Promise<AuthResponse> {
    const response = await apiClient.put<AuthResponse>("/users/profile", data);
    return response.data;
  },

  async changePassword(data: ChangePasswordData): Promise<void> {
    await apiClient.put("/users/password", data);
  },
};

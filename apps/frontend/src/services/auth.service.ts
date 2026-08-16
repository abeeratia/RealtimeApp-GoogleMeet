import { apiClient } from "../lib/api-client";
import { RegisterCredentials, LoginCredentials, AuthResponse } from "@google-meat/shared";

export const authService = {
  async register(data: RegisterCredentials): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>("/auth/register", data);
    const result = response.data;
    if (result.success && result.data?.accessToken) {
      apiClient.defaults.headers.common.Authorization = `Bearer ${result.data.accessToken}`;
    }
    return result;
  },

  async login(data: LoginCredentials): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>("/auth/login", data);
    const result = response.data;
    if (result.success && result.data?.accessToken) {
      apiClient.defaults.headers.common.Authorization = `Bearer ${result.data.accessToken}`;
    }
    return result;
  },

  async logout(): Promise<void> {
    await apiClient.post("/auth/logout");
    delete apiClient.defaults.headers.common.Authorization;
  },

  async getMe(): Promise<AuthResponse> {
    const response = await apiClient.get<AuthResponse>("/auth/me");
    return response.data;
  },
};

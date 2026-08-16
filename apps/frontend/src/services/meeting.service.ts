import { apiClient } from "../lib/api-client";
import { CreateMeetingData, UpdateMeetingData, Meeting } from "@google-meat/shared";

interface SuccessResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export const meetingService = {
  async createMeeting(data: CreateMeetingData): Promise<Meeting> {
    const response = await apiClient.post<SuccessResponse<Meeting>>("/meetings", data);
    return response.data.data;
  },

  async getMeeting(id: string): Promise<Meeting> {
    const response = await apiClient.get<SuccessResponse<Meeting>>(`/meetings/${id}`);
    return response.data.data;
  },

  async getMyMeetings(): Promise<Meeting[]> {
    const response = await apiClient.get<SuccessResponse<Meeting[]>>("/meetings/mine");
    return response.data.data;
  },

  async updateMeeting(id: string, data: UpdateMeetingData): Promise<Meeting> {
    const response = await apiClient.patch<SuccessResponse<Meeting>>(`/meetings/${id}`, data);
    return response.data.data;
  },

  async deleteMeeting(id: string): Promise<void> {
    await apiClient.delete(`/meetings/${id}`);
  },
};

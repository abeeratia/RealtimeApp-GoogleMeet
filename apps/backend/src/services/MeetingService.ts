import { CreateMeetingData, UpdateMeetingData, MeetingStatus } from '@google-meat/shared';
import { meetingRepository } from '../repositories/MeetingRepository';
import { NotFoundError, ForbiddenError } from '../errors';
import crypto from 'crypto';
import mongoose from 'mongoose';

export class MeetingService {
  /**
   * Generates a 10-character meeting ID in the format "abc-defg-hij"
   */
  private generateMeetingId(): string {
    const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < 10; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `${result.slice(0, 3)}-${result.slice(3, 7)}-${result.slice(7)}`;
  }

  async createMeeting(hostId: string, data: CreateMeetingData) {
    let meetingId = this.generateMeetingId();
    
    // Ensure uniqueness (simple retry logic)
    let existing = await meetingRepository.findByMeetingId(meetingId);
    while (existing) {
      meetingId = this.generateMeetingId();
      existing = await meetingRepository.findByMeetingId(meetingId);
    }

    const meetingData = {
      meetingId,
      hostId: new mongoose.Types.ObjectId(hostId),
      title: data.title,
      description: data.description,
      status: MeetingStatus.SCHEDULED,
      scheduledStartTime: data.scheduledStartTime ? new Date(data.scheduledStartTime) : undefined,
      scheduledEndTime: data.scheduledEndTime ? new Date(data.scheduledEndTime) : undefined,
    };

    return await meetingRepository.create(meetingData);
  }

  async getMeetingById(meetingId: string) {
    const meeting = await meetingRepository.findByMeetingId(meetingId);
    if (!meeting) {
      throw new NotFoundError('Meeting not found');
    }
    return meeting;
  }

  async getMyMeetings(userId: string) {
    return await meetingRepository.findByHostId(userId);
  }

  async updateMeeting(userId: string, meetingId: string, data: UpdateMeetingData) {
    const meeting = await this.getMeetingById(meetingId);

    if (meeting.hostId.toString() !== userId) {
      throw new ForbiddenError('You do not have permission to update this meeting');
    }

    const updated = await meetingRepository.update(meetingId, data);
    if (!updated) {
      throw new NotFoundError('Meeting not found');
    }
    return updated;
  }

  async deleteMeeting(userId: string, meetingId: string) {
    const meeting = await this.getMeetingById(meetingId);

    if (meeting.hostId.toString() !== userId) {
      throw new ForbiddenError('You do not have permission to delete this meeting');
    }

    await meetingRepository.delete(meetingId);
    return true;
  }
}

export const meetingService = new MeetingService();

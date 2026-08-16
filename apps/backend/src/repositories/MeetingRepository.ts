import { Meeting, IMeeting } from '../models/Meeting';
import { CreateMeetingData, UpdateMeetingData } from '@google-meat/shared';

export class MeetingRepository {
  async create(data: Partial<IMeeting>): Promise<IMeeting> {
    const meeting = new Meeting(data);
    return await meeting.save();
  }

  async findById(id: string): Promise<IMeeting | null> {
    return await Meeting.findById(id).exec();
  }

  async findByMeetingId(meetingId: string): Promise<IMeeting | null> {
    return await Meeting.findOne({ meetingId }).exec();
  }

  async findByHostId(hostId: string): Promise<IMeeting[]> {
    return await Meeting.find({ hostId }).sort({ createdAt: -1 }).exec();
  }

  async update(meetingId: string, data: UpdateMeetingData): Promise<IMeeting | null> {
    return await Meeting.findOneAndUpdate({ meetingId }, { $set: data }, { new: true }).exec();
  }

  async updateStatus(meetingId: string, status: string): Promise<IMeeting | null> {
    return await Meeting.findOneAndUpdate({ meetingId }, { $set: { status } }, { new: true }).exec();
  }

  async delete(meetingId: string): Promise<boolean> {
    const result = await Meeting.deleteOne({ meetingId }).exec();
    return result.deletedCount === 1;
  }
}

export const meetingRepository = new MeetingRepository();

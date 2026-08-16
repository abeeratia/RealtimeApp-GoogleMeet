import mongoose, { Schema, Document } from 'mongoose';
import { MeetingStatus } from '@google-meat/shared';

export interface IMeeting extends Document {
  meetingId: string;
  hostId: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  status: MeetingStatus;
  scheduledStartTime?: Date;
  scheduledEndTime?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const MeetingSchema = new Schema<IMeeting>(
  {
    meetingId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    hostId: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    description: {
      type: String,
      trim: true,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: Object.values(MeetingStatus),
      default: MeetingStatus.ACTIVE,
    },
    scheduledStartTime: {
      type: Date,
    },
    scheduledEndTime: {
      type: Date,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = (ret as any)._id;
        delete (ret as any)._id;
        delete (ret as any).__v;
      },
    },
  }
);

// Create compound indexes if needed (e.g., fetching meetings by host)
MeetingSchema.index({ hostId: 1, createdAt: -1 });

export const Meeting = mongoose.model<IMeeting>('Meeting', MeetingSchema);

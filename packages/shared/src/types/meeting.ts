export enum MeetingStatus {
  SCHEDULED = "SCHEDULED",
  ACTIVE = "ACTIVE",
  ENDED = "ENDED",
}

export interface Meeting {
  id: string;
  meetingId: string; // The 10-char string like abc-defg-hij
  hostId: string;
  title: string;
  description?: string;
  status: MeetingStatus;
  scheduledStartTime?: Date;
  scheduledEndTime?: Date;
  createdAt: Date;
  updatedAt: Date;
}

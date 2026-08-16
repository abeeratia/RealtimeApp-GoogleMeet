import { z } from "zod";
import { MeetingStatus } from "../types/meeting";

export const CreateMeetingSchema = z.object({
  title: z.string().min(1, "Title is required").max(100, "Title is too long"),
  description: z.string().max(500, "Description is too long").optional(),
  scheduledStartTime: z.string().datetime().optional(),
  scheduledEndTime: z.string().datetime().optional(),
});

export const UpdateMeetingSchema = z.object({
  title: z.string().min(1, "Title is required").max(100).optional(),
  description: z.string().max(500).optional(),
  status: z.nativeEnum(MeetingStatus).optional(),
  scheduledStartTime: z.string().datetime().optional(),
  scheduledEndTime: z.string().datetime().optional(),
});

export type CreateMeetingData = z.infer<typeof CreateMeetingSchema>;
export type UpdateMeetingData = z.infer<typeof UpdateMeetingSchema>;

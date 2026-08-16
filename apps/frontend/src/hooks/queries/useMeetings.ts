import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { meetingService } from '../../services/meeting.service';
import { CreateMeetingData, UpdateMeetingData } from '@google-meat/shared';

export const meetingKeys = {
  all: ['meetings'] as const,
  mine: () => [...meetingKeys.all, 'mine'] as const,
  detail: (id: string) => [...meetingKeys.all, 'detail', id] as const,
};

export function useMyMeetings() {
  return useQuery({
    queryKey: meetingKeys.mine(),
    queryFn: () => meetingService.getMyMeetings(),
  });
}

export function useMeeting(id: string) {
  return useQuery({
    queryKey: meetingKeys.detail(id),
    queryFn: () => meetingService.getMeeting(id),
    enabled: !!id,
  });
}

export function useCreateMeeting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateMeetingData) => meetingService.createMeeting(data),
    onSuccess: (newMeeting) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.mine() });
      queryClient.setQueryData(meetingKeys.detail(newMeeting.meetingId), newMeeting);
    },
  });
}

export function useUpdateMeeting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateMeetingData }) =>
      meetingService.updateMeeting(id, data),
    onSuccess: (updatedMeeting) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.mine() });
      queryClient.setQueryData(meetingKeys.detail(updatedMeeting.meetingId), updatedMeeting);
    },
  });
}

export function useDeleteMeeting() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => meetingService.deleteMeeting(id),
    onSuccess: (_, id) => {
      queryClient.invalidateQueries({ queryKey: meetingKeys.mine() });
      queryClient.removeQueries({ queryKey: meetingKeys.detail(id) });
    },
  });
}

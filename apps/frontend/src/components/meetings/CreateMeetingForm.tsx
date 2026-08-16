'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateMeetingSchema, CreateMeetingData } from '@google-meat/shared';
import { useCreateMeeting } from '../../hooks/queries/useMeetings';
import { Button } from '../ui/button';
import { Video, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function CreateMeetingForm() {
  const router = useRouter();
  const [isScheduling, setIsScheduling] = useState(false);
  const createMeeting = useCreateMeeting();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateMeetingData>({
    resolver: zodResolver(CreateMeetingSchema),
    defaultValues: {
      title: 'New Meeting',
    },
  });

  const onSubmit = async (data: CreateMeetingData) => {
    try {
      const meeting = await createMeeting.mutateAsync(data);
      // Redirect to the meeting page immediately
      router.push(`/meeting/${meeting.meetingId}`);
    } catch (error) {
      console.error('Failed to create meeting:', error);
    }
  };

  const startInstantMeeting = async () => {
    try {
      const meeting = await createMeeting.mutateAsync({ title: 'Instant Meeting' });
      router.push(`/meeting/${meeting.meetingId}`);
    } catch (error) {
      console.error('Failed to create instant meeting:', error);
    }
  };

  return (
    <div className="w-full max-w-md p-6 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Start or Schedule a Meeting</h2>
      
      <div className="flex flex-col gap-4">
        <Button 
          onClick={startInstantMeeting} 
          disabled={createMeeting.isPending}
          className="w-full flex items-center justify-center gap-2 py-6 text-lg"
        >
          <Video className="w-6 h-6" />
          {createMeeting.isPending ? 'Starting...' : 'Start Instant Meeting'}
        </Button>

        <div className="relative flex items-center py-2">
          <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
          <span className="flex-shrink-0 mx-4 text-gray-400 text-sm">OR</span>
          <div className="flex-grow border-t border-gray-200 dark:border-gray-700"></div>
        </div>

        {!isScheduling ? (
          <Button 
            variant="outline" 
            onClick={() => setIsScheduling(true)}
            className="w-full flex items-center justify-center gap-2"
          >
            <Calendar className="w-5 h-5" />
            Schedule for later
          </Button>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 animate-in fade-in slide-in-from-top-4 duration-300">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Meeting Title
              </label>
              <input
                {...register('title')}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                placeholder="E.g., Team Sync"
              />
              {errors.title && (
                <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Description (Optional)
              </label>
              <textarea
                {...register('description')}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white h-20 resize-none"
                placeholder="Agenda or notes..."
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            <div className="flex gap-3 pt-2">
              <Button type="button" variant="outline" className="flex-1" onClick={() => setIsScheduling(false)}>
                Cancel
              </Button>
              <Button type="submit" className="flex-1" disabled={createMeeting.isPending}>
                Schedule
              </Button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

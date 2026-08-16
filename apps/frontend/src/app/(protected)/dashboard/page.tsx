'use client';

import { useMyMeetings } from '@/hooks/queries/useMeetings';
import { CreateMeetingForm } from '@/components/meetings/CreateMeetingForm';
import { useAuth } from '@/hooks/useAuth';
import { Calendar, Video, Clock } from 'lucide-react';
import Link from 'next/link';
import { format } from 'date-fns';

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: meetings, isLoading } = useMyMeetings();

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Welcome back, {user?.name || 'User'}
            </h1>
            <p className="text-gray-600 dark:text-gray-400 mt-1">
              Connect, collaborate, and celebrate from anywhere with Google Meat.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Left Column - Actions */}
          <div className="lg:col-span-1 space-y-6">
            <CreateMeetingForm />
          </div>
          
          {/* Right Column - Meeting List */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
              <div className="p-6 border-b border-gray-100 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-blue-500" />
                  Your Meetings
                </h2>
              </div>
              
              <div className="divide-y divide-gray-100 dark:divide-gray-700">
                {isLoading ? (
                  <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                    Loading your meetings...
                  </div>
                ) : meetings && meetings.length > 0 ? (
                  meetings.map((meeting) => (
                    <div key={meeting.id} className="p-6 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors">
                      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                            {meeting.title}
                          </h3>
                          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {meeting.scheduledStartTime 
                                ? format(new Date(meeting.scheduledStartTime), 'MMM d, h:mm a') 
                                : 'Instant Meeting'}
                            </span>
                            <span className="flex items-center gap-1">
                              <Video className="w-4 h-4" />
                              ID: {meeting.meetingId}
                            </span>
                          </div>
                          {meeting.description && (
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                              {meeting.description}
                            </p>
                          )}
                        </div>
                        <div className="flex-shrink-0">
                          <Link 
                            href={`/meeting/${meeting.meetingId}`}
                            className="inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                          >
                            Join
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-12 text-center">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 mb-4">
                      <Video className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">No meetings yet</h3>
                    <p className="text-gray-500 dark:text-gray-400">
                      Create an instant meeting or schedule one for later to get started.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

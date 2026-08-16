import { Server, Socket } from 'socket.io';
import { ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData } from '@google-meat/shared';
import { logger } from '../utils/logger';

export const registerMeetingHandlers = (
  io: Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>
) => {
  socket.on('meeting:join', async ({ meetingId }, callback) => {
    try {
      // In a real app, verify the meeting exists and user is authorized.
      socket.join(meetingId);
      socket.data.meetingId = meetingId;

      logger.info(`User ${socket.data.userId} joined meeting ${meetingId}`);

      // Notify others in the room
      socket.to(meetingId).emit('participant:joined', {
        participantId: socket.id,
        userId: socket.data.userId,
        name: 'Participant', // In real app, fetch from DB
      });

      // Send success callback
      callback({ success: true });
    } catch (error) {
      logger.error(error, 'Error joining meeting');
      callback({ success: false, error: 'Failed to join meeting' });
    }
  });

  socket.on('meeting:leave', ({ meetingId }) => {
    socket.leave(meetingId);
    socket.data.meetingId = undefined;
    
    logger.info(`User ${socket.data.userId} left meeting ${meetingId}`);

    socket.to(meetingId).emit('participant:left', {
      participantId: socket.id,
    });
  });

  socket.on('disconnect', () => {
    if (socket.data.meetingId) {
      socket.to(socket.data.meetingId).emit('participant:left', {
        participantId: socket.id,
      });
      logger.info(`User ${socket.data.userId} disconnected from meeting ${socket.data.meetingId}`);
    }
  });
};

import { Server } from 'socket.io';
import { ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData } from '@google-meat/shared';
import { logger } from '../utils/logger';
import { socketAuthMiddleware } from './auth.middleware';
import { registerMeetingHandlers } from './meeting.handler';
import { registerChatHandlers } from './chat.handler';
import { registerWebRTCHandlers } from './webrtc.handler';

export const setupSockets = (
  io: Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>
) => {
  logger.info('Initializing Socket.IO...');

  // Use authentication middleware
  io.use(socketAuthMiddleware);

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id} (User: ${socket.data.userId})`);

    // Register modular event handlers
    registerMeetingHandlers(io, socket);
    registerChatHandlers(io, socket);
    registerWebRTCHandlers(io, socket);

    socket.on('disconnect', (reason) => {
      logger.info(`Socket disconnected: ${socket.id} (Reason: ${reason})`);
    });
  });
};

import { Server, Socket } from 'socket.io';
import { ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData } from '@google-meat/shared';

export const registerChatHandlers = (
  io: Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>
) => {
  socket.on('chat:send', ({ meetingId, text }) => {
    // In a real app, you might save the chat message to the DB here

    // Broadcast the message to everyone in the room (including sender if desired, or use socket.to() to exclude sender)
    // We use io.to() to broadcast to everyone
    io.to(meetingId).emit('chat:message', {
      id: Math.random().toString(36).substring(7),
      senderId: socket.data.userId,
      senderName: 'Participant', // In real app, get from DB
      text,
      timestamp: new Date(),
    });
  });
};

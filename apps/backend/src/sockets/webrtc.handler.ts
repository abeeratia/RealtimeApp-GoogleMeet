import { Server, Socket } from 'socket.io';
import { ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData } from '@google-meat/shared';

export const registerWebRTCHandlers = (
  io: Server<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>,
  socket: Socket<ClientToServerEvents, ServerToClientEvents, InterServerEvents, SocketData>
) => {
  socket.on('webrtc:offer', ({ targetId, sdp }) => {
    // Relay offer to the target user
    socket.to(targetId).emit('webrtc:offer', {
      senderId: socket.id,
      sdp,
    });
  });

  socket.on('webrtc:answer', ({ targetId, sdp }) => {
    // Relay answer back to the sender
    socket.to(targetId).emit('webrtc:answer', {
      senderId: socket.id,
      sdp,
    });
  });

  socket.on('webrtc:ice-candidate', ({ targetId, candidate }) => {
    // Relay ICE candidate to the peer
    socket.to(targetId).emit('webrtc:ice-candidate', {
      senderId: socket.id,
      candidate,
    });
  });
  
  socket.on('screen:start', ({ meetingId }) => {
    socket.to(meetingId).emit('screen:start', {
      participantId: socket.id,
    });
  });

  socket.on('screen:stop', ({ meetingId }) => {
    socket.to(meetingId).emit('screen:stop', {
      participantId: socket.id,
    });
  });
};

export interface ServerToClientEvents {
  "meeting:joined": (data: { meetingId: string; participants: any[] }) => void;
  "meeting:error": (error: { message: string }) => void;
  
  "participant:joined": (data: { participantId: string; userId: string; name: string }) => void;
  "participant:left": (data: { participantId: string }) => void;
  "participant:updated": (data: { participantId: string; updates: any }) => void;

  "chat:message": (data: { id: string; senderId: string; senderName: string; text: string; timestamp: Date }) => void;

  "webrtc:offer": (data: { sdp: string; senderId: string }) => void;
  "webrtc:answer": (data: { sdp: string; senderId: string }) => void;
  "webrtc:ice-candidate": (data: { candidate: any; senderId: string }) => void;
  
  "screen:start": (data: { participantId: string }) => void;
  "screen:stop": (data: { participantId: string }) => void;
}

export interface ClientToServerEvents {
  "meeting:join": (data: { meetingId: string }, callback: (res: { success: boolean; error?: string }) => void) => void;
  "meeting:leave": (data: { meetingId: string }) => void;

  "chat:send": (data: { meetingId: string; text: string }) => void;

  "webrtc:offer": (data: { targetId: string; sdp: string }) => void;
  "webrtc:answer": (data: { targetId: string; sdp: string }) => void;
  "webrtc:ice-candidate": (data: { targetId: string; candidate: any }) => void;

  "screen:start": (data: { meetingId: string }) => void;
  "screen:stop": (data: { meetingId: string }) => void;
}

export interface InterServerEvents {
  ping: () => void;
}

export interface SocketData {
  userId: string;
  meetingId?: string;
}

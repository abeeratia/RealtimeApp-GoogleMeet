import { useState, useCallback, useEffect } from 'react';
import { useSocket } from '../providers/SocketProvider';

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: Date;
}

export const useChat = (meetingId: string) => {
  const { socket, isConnected } = useSocket();
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    if (!socket || !isConnected) return;

    const handleNewMessage = (message: ChatMessage) => {
      setMessages((prev) => [...prev, message]);
    };

    socket.on('chat:message', handleNewMessage);

    return () => {
      socket.off('chat:message', handleNewMessage);
    };
  }, [socket, isConnected]);

  const sendMessage = useCallback(
    (text: string) => {
      if (socket && isConnected) {
        socket.emit('chat:send', {
          meetingId,
          text,
        });
      }
    },
    [socket, isConnected, meetingId]
  );

  return {
    messages,
    sendMessage,
  };
};

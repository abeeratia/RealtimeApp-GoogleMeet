import { io, Socket } from 'socket.io-client';
import { ServerToClientEvents, ClientToServerEvents } from '@google-meat/shared';

// Define the typed socket based on our shared types
export type TypedSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

class SocketClient {
  private static instance: TypedSocket | null = null;
  private static readonly SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  private constructor() {}

  public static getInstance(): TypedSocket {
    if (!SocketClient.instance) {
      SocketClient.instance = io(this.SOCKET_URL, {
        autoConnect: false,
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        withCredentials: true,
      });
    }

    return SocketClient.instance;
  }

  public static disconnect() {
    if (SocketClient.instance) {
      SocketClient.instance.disconnect();
      SocketClient.instance = null;
    }
  }
}

export default SocketClient;

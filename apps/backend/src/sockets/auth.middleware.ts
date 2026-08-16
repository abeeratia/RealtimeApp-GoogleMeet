import { Socket } from 'socket.io';
import { ExtendedError } from 'socket.io/dist/namespace';
import jwt from 'jsonwebtoken';
import cookie from 'cookie';
import { env } from '../config/env';

export const socketAuthMiddleware = (socket: Socket, next: (err?: ExtendedError) => void) => {
  try {
    const cookies = cookie.parse(socket.handshake.headers.cookie || '');
    const token = cookies.accessToken;

    if (!token) {
      return next(new Error('Authentication error: Token missing'));
    }

    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as { userId: string };
    
    // Store user ID in socket.data
    socket.data.userId = decoded.userId;
    
    next();
  } catch (error) {
    next(new Error('Authentication error: Invalid token'));
  }
};

import { useEffect, useRef, useState, useCallback } from 'react';
import { useSocket } from '../providers/SocketProvider';
import { RTC_CONFIG } from '../lib/webrtc';
import { TypedSocket } from '../lib/socket-client';

interface Peer {
  connection: RTCPeerConnection;
  stream?: MediaStream;
}

export const useWebRTC = (meetingId: string, localStream: MediaStream | null) => {
  const { socket, isConnected } = useSocket();
  const [peers, setPeers] = useState<Record<string, Peer>>({});
  const peersRef = useRef<Record<string, Peer>>({});

  const updatePeers = useCallback((newPeers: Record<string, Peer>) => {
    peersRef.current = newPeers;
    setPeers({ ...newPeers });
  }, []);

  const createPeerConnection = useCallback((participantId: string, isInitiator: boolean, currentSocket: TypedSocket) => {
    const peerConnection = new RTCPeerConnection(RTC_CONFIG);

    // Add local tracks to peer connection
    if (localStream) {
      localStream.getTracks().forEach((track) => {
        peerConnection.addTrack(track, localStream);
      });
    }

    // Handle incoming tracks
    peerConnection.ontrack = (event) => {
      const [remoteStream] = event.streams;
      updatePeers({
        ...peersRef.current,
        [participantId]: {
          ...peersRef.current[participantId],
          stream: remoteStream,
        },
      });
    };

    // Handle ICE candidates
    peerConnection.onicecandidate = (event) => {
      if (event.candidate) {
        currentSocket.emit('webrtc:ice-candidate', {
          targetId: participantId,
          candidate: event.candidate,
        });
      }
    };

    // If initiator, create offer
    if (isInitiator) {
      peerConnection
        .createOffer()
        .then((offer) => peerConnection.setLocalDescription(offer))
        .then(() => {
          if (peerConnection.localDescription && peerConnection.localDescription.sdp) {
            currentSocket.emit('webrtc:offer', {
              targetId: participantId,
              sdp: peerConnection.localDescription.sdp,
            });
          }
        })
        .catch(console.error);
    }

    return peerConnection;
  }, [localStream, updatePeers]);

  useEffect(() => {
    if (!socket || !isConnected) return;

    // Handle new participant joining
    const handleParticipantJoined = ({ participantId }: { participantId: string; userId: string; name: string }) => {
      const peerConnection = createPeerConnection(participantId, true, socket);
      updatePeers({
        ...peersRef.current,
        [participantId]: { connection: peerConnection },
      });
    };

    // Handle participant leaving
    const handleParticipantLeft = ({ participantId }: { participantId: string }) => {
      const peer = peersRef.current[participantId];
      if (peer) {
        peer.connection.close();
        const newPeers = { ...peersRef.current };
        delete newPeers[participantId];
        updatePeers(newPeers);
      }
    };

    // Handle incoming offer
    const handleOffer = async ({ senderId, sdp }: { senderId: string; sdp: string }) => {
      const peerConnection = createPeerConnection(senderId, false, socket);
      updatePeers({
        ...peersRef.current,
        [senderId]: { connection: peerConnection },
      });

      try {
        await peerConnection.setRemoteDescription(new RTCSessionDescription({ type: 'offer', sdp }));
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);

        if (answer.sdp) {
          socket.emit('webrtc:answer', {
            targetId: senderId,
            sdp: answer.sdp,
          });
        }
      } catch (error) {
        console.error('Error handling offer:', error);
      }
    };

    // Handle incoming answer
    const handleAnswer = async ({ senderId, sdp }: { senderId: string; sdp: string }) => {
      const peer = peersRef.current[senderId];
      if (peer) {
        try {
          await peer.connection.setRemoteDescription(new RTCSessionDescription({ type: 'answer', sdp }));
        } catch (error) {
          console.error('Error setting remote description for answer:', error);
        }
      }
    };

    // Handle incoming ICE candidate
    const handleIceCandidate = async ({ senderId, candidate }: { senderId: string; candidate: RTCIceCandidateInit }) => {
      const peer = peersRef.current[senderId];
      if (peer) {
        try {
          await peer.connection.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (error) {
          console.error('Error adding ICE candidate:', error);
        }
      }
    };

    // Register event listeners
    socket.on('participant:joined', handleParticipantJoined);
    socket.on('participant:left', handleParticipantLeft);
    socket.on('webrtc:offer', handleOffer);
    socket.on('webrtc:answer', handleAnswer);
    socket.on('webrtc:ice-candidate', handleIceCandidate);

    // Join the meeting room
    socket.emit('meeting:join', { meetingId }, (res) => {
      if (!res.success) {
        console.error('Failed to join meeting:', res.error);
      }
    });

    return () => {
      // Unregister event listeners
      socket.off('participant:joined', handleParticipantJoined);
      socket.off('participant:left', handleParticipantLeft);
      socket.off('webrtc:offer', handleOffer);
      socket.off('webrtc:answer', handleAnswer);
      socket.off('webrtc:ice-candidate', handleIceCandidate);

      // Leave the meeting
      if (meetingId) {
        socket.emit('meeting:leave', { meetingId });
      }

      // Clean up all peer connections
      Object.values(peersRef.current).forEach((peer) => {
        peer.connection.close();
      });
      updatePeers({});
    };
  }, [socket, isConnected, meetingId, createPeerConnection, updatePeers]);

  const replaceVideoTrack = useCallback((newVideoTrack: MediaStreamTrack) => {
    Object.values(peersRef.current).forEach((peer) => {
      const senders = peer.connection.getSenders();
      const videoSender = senders.find((s) => s.track?.kind === 'video');
      if (videoSender) {
        videoSender.replaceTrack(newVideoTrack).catch(console.error);
      }
    });
  }, []);

  return { peers, replaceVideoTrack };
};

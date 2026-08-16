"use client";

import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { useMediaStream } from '@/hooks/useMediaStream';
import { useWebRTC } from '@/hooks/useWebRTC';
import { useChat } from '@/hooks/useChat';
import { useSocket } from '@/providers/SocketProvider';
import VideoGrid from '@/components/meetings/VideoGrid';
import MeetingControls from '@/components/meetings/MeetingControls';
import ChatSidebar from '@/components/meetings/ChatSidebar';
import { Loader2 } from 'lucide-react';

export default function MeetingPage() {
  const { id: meetingId } = useParams() as { id: string };
  const router = useRouter();
  const { user } = useAuth();
  const { isConnected } = useSocket();
  const [hasJoined, setHasJoined] = useState(false);
  const [isChatOpen, setIsChatOpen] = useState(false);

  const {
    stream: localStream,
    isAudioEnabled,
    isVideoEnabled,
    isScreenSharing,
    error: mediaError,
    startStream,
    stopStream,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
  } = useMediaStream();

  const { peers, replaceVideoTrack } = useWebRTC(meetingId, localStream);
  const { messages, sendMessage } = useChat(meetingId);

  // Initialize media stream on mount
  useEffect(() => {
    startStream();
    return () => {
      stopStream();
    };
  }, [startStream, stopStream]);

  // Wait for socket and stream before fully joining
  useEffect(() => {
    if (isConnected && localStream) {
      setHasJoined(true);
    }
  }, [isConnected, localStream]);

  // Construct participants list combining local user + remote peers
  const participants = useMemo(() => {
    const list = [];
    
    // Add local user
    if (user) {
      list.push({
        id: user.id,
        name: user.name,
        stream: localStream,
        isLocal: true,
        isAudioEnabled,
        isVideoEnabled,
      });
    }

    // Add remote peers
    Object.entries(peers).forEach(([peerId, peer]) => {
      list.push({
        id: peerId,
        // Since we don't have the peer name in the RTCPeerConnection,
        // we'd typically get this from a separate state or metadata. 
        // For now, we fallback to a truncated ID. In a fully polished version, 
        // we would store participant metadata in a global store.
        name: `Guest ${peerId.substring(0, 4)}`,
        stream: peer.stream || null,
        isLocal: false,
        // Defaulting to true visually for remote peers until we sync state
        isAudioEnabled: true,
        isVideoEnabled: true,
      });
    });

    return list;
  }, [user, localStream, isAudioEnabled, isVideoEnabled, peers]);

  const handleLeave = () => {
    stopStream();
    // useWebRTC automatically handles leaving on unmount
  };

  const handleToggleScreenShare = () => {
    toggleScreenShare((newVideoTrack: MediaStreamTrack) => {
      // Whenever the screen track is ready or stops, we replace it in the active peer connections
      replaceVideoTrack(newVideoTrack);
    });
  };

  if (!hasJoined) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-gray-950 text-white">
        <Loader2 className="w-12 h-12 animate-spin text-indigo-500 mb-4" />
        <h2 className="text-xl font-medium">Joining Meeting...</h2>
        {mediaError && (
          <p className="text-red-400 mt-2 text-sm">{mediaError}</p>
        )}
      </div>
    );
  }

  return (
    <div className="relative w-full h-screen bg-gray-950 overflow-hidden">
      {/* Top Bar Info */}
      <div className="absolute top-0 left-0 right-0 p-4 flex items-center justify-between z-10 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
          <h1 className="text-white font-medium">Meeting ID: {meetingId}</h1>
        </div>
      </div>

      {/* Main Grid area - resizes when chat is open */}
      <div 
        className={`absolute inset-0 pt-16 pb-28 transition-all duration-300 ease-in-out ${
          isChatOpen ? 'pr-80' : 'pr-0'
        }`}
      >
        <VideoGrid participants={participants} />
      </div>

      {/* Chat Sidebar */}
      <ChatSidebar 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        messages={messages}
        onSendMessage={sendMessage}
      />

      {/* Bottom Controls */}
      <MeetingControls
        isAudioEnabled={isAudioEnabled}
        isVideoEnabled={isVideoEnabled}
        isChatOpen={isChatOpen}
        isScreenSharing={isScreenSharing}
        onToggleAudio={toggleAudio}
        onToggleVideo={toggleVideo}
        onToggleChat={() => setIsChatOpen((prev) => !prev)}
        onToggleScreenShare={handleToggleScreenShare}
        onLeave={handleLeave}
      />
    </div>
  );
}

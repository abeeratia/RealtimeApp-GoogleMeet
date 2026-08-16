"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Video, VideoOff, PhoneOff, MonitorUp, MessageSquare } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface MeetingControlsProps {
  isAudioEnabled: boolean;
  isVideoEnabled: boolean;
  isChatOpen: boolean;
  isScreenSharing: boolean;
  onToggleAudio: () => void;
  onToggleVideo: () => void;
  onToggleChat: () => void;
  onToggleScreenShare: () => void;
  onLeave: () => void;
}

export default function MeetingControls({
  isAudioEnabled,
  isVideoEnabled,
  isChatOpen,
  isScreenSharing,
  onToggleAudio,
  onToggleVideo,
  onToggleChat,
  onToggleScreenShare,
  onLeave,
}: MeetingControlsProps) {
  const router = useRouter();

  const handleLeave = () => {
    onLeave();
    router.push('/dashboard');
  };

  return (
    <motion.div
      initial={{ y: 50, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-4 px-6 py-4 bg-black/60 backdrop-blur-xl rounded-2xl shadow-2xl border border-white/10"
    >
      <button
        onClick={onToggleAudio}
        className={`p-4 rounded-full transition-all duration-200 flex items-center justify-center ${
          isAudioEnabled
            ? 'bg-gray-700/50 hover:bg-gray-600/50 text-white'
            : 'bg-red-500 hover:bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]'
        }`}
      >
        {isAudioEnabled ? <Mic size={24} /> : <MicOff size={24} />}
      </button>

      <button
        onClick={onToggleVideo}
        className={`p-4 rounded-full transition-all duration-200 flex items-center justify-center ${
          isVideoEnabled
            ? 'bg-gray-700/50 hover:bg-gray-600/50 text-white'
            : 'bg-red-500 hover:bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.5)]'
        }`}
      >
        {isVideoEnabled ? <Video size={24} /> : <VideoOff size={24} />}
      </button>

      {/* Screen Share */}
      <button
        onClick={onToggleScreenShare}
        className={`p-4 rounded-full transition-all duration-200 flex items-center justify-center ${
          isScreenSharing
            ? 'bg-blue-500 hover:bg-blue-600 text-white shadow-[0_0_15px_rgba(59,130,246,0.5)]'
            : 'bg-gray-700/50 hover:bg-gray-600/50 text-white'
        }`}
        title={isScreenSharing ? "Stop sharing" : "Share Screen"}
      >
        <MonitorUp size={24} />
      </button>

      {/* Chat Toggle */}
      <button
        onClick={onToggleChat}
        className={`p-4 rounded-full transition-all duration-200 flex items-center justify-center ${
          isChatOpen
            ? 'bg-indigo-500 hover:bg-indigo-600 text-white shadow-[0_0_15px_rgba(99,102,241,0.5)]'
            : 'bg-gray-700/50 hover:bg-gray-600/50 text-white'
        }`}
        title="Toggle Chat"
      >
        <MessageSquare size={24} />
      </button>

      <div className="w-px h-8 bg-white/20 mx-2" />

      <button
        onClick={handleLeave}
        className="px-6 py-4 rounded-full transition-all duration-200 flex items-center justify-center bg-red-600 hover:bg-red-700 text-white font-medium gap-2 shadow-[0_0_20px_rgba(220,38,38,0.4)]"
      >
        <PhoneOff size={24} />
        <span>Leave</span>
      </button>
    </motion.div>
  );
}

"use client";

import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Mic, MicOff, Video, VideoOff } from 'lucide-react';

interface VideoCardProps {
  stream: MediaStream | null;
  name: string;
  isLocal?: boolean;
  isAudioEnabled?: boolean;
  isVideoEnabled?: boolean;
}

export default function VideoCard({
  stream,
  name,
  isLocal = false,
  isAudioEnabled = true,
  isVideoEnabled = true,
}: VideoCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      className="relative w-full h-full bg-gray-900 rounded-2xl overflow-hidden shadow-lg group flex items-center justify-center"
    >
      {!isVideoEnabled ? (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
          <div className="w-24 h-24 rounded-full bg-indigo-600 flex items-center justify-center text-4xl text-white font-bold uppercase shadow-xl">
            {name.charAt(0)}
          </div>
        </div>
      ) : (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal} // Always mute local video to prevent echo
          className={`w-full h-full object-cover ${isLocal ? 'scale-x-[-1]' : ''}`}
        />
      )}

      {/* Overlays */}
      <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center z-10 pointer-events-none">
        <div className="px-3 py-1.5 bg-black/50 backdrop-blur-md rounded-lg text-white text-sm font-medium shadow-sm">
          {name} {isLocal ? '(You)' : ''}
        </div>
        
        <div className="flex gap-2">
          {!isAudioEnabled && (
            <div className="p-1.5 bg-red-500/80 backdrop-blur-md rounded-full text-white shadow-sm">
              <MicOff size={16} />
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

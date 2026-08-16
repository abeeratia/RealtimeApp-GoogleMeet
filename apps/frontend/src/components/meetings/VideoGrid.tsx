"use client";

import React, { useMemo } from 'react';
import VideoCard from './VideoCard';
import { AnimatePresence } from 'framer-motion';

interface Participant {
  id: string;
  name: string;
  stream: MediaStream | null;
  isLocal?: boolean;
  isAudioEnabled?: boolean;
  isVideoEnabled?: boolean;
}

interface VideoGridProps {
  participants: Participant[];
}

export default function VideoGrid({ participants }: VideoGridProps) {
  // Determine grid layout based on participant count
  const gridLayout = useMemo(() => {
    const count = participants.length;
    if (count === 1) return 'grid-cols-1 grid-rows-1';
    if (count === 2) return 'grid-cols-1 md:grid-cols-2 grid-rows-2 md:grid-rows-1';
    if (count <= 4) return 'grid-cols-2 grid-rows-2';
    if (count <= 6) return 'grid-cols-2 md:grid-cols-3 grid-rows-3 md:grid-rows-2';
    if (count <= 9) return 'grid-cols-3 grid-rows-3';
    return 'grid-cols-3 md:grid-cols-4 grid-rows-4 md:grid-rows-3';
  }, [participants.length]);

  return (
    <div className={`w-full h-full p-4 grid gap-4 ${gridLayout} auto-rows-fr`}>
      <AnimatePresence mode="popLayout">
        {participants.map((p) => (
          <div key={p.id} className="w-full h-full min-h-[200px]">
            <VideoCard
              stream={p.stream}
              name={p.name}
              isLocal={p.isLocal}
              isAudioEnabled={p.isAudioEnabled}
              isVideoEnabled={p.isVideoEnabled}
            />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}

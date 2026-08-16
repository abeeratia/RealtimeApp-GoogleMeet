import { useState, useCallback, useEffect, useRef } from 'react';

export const useMediaStream = () => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [isAudioEnabled, setIsAudioEnabled] = useState(true);
  const [isVideoEnabled, setIsVideoEnabled] = useState(true);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const originalVideoTrackRef = useRef<MediaStreamTrack | null>(null);

  const startStream = useCallback(async () => {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: true,
      });
      setStream(mediaStream);
      
      const videoTrack = mediaStream.getVideoTracks()[0];
      if (videoTrack) {
        originalVideoTrackRef.current = videoTrack;
      }
      
      setError(null);
    } catch (err: any) {
      console.error('Error accessing media devices:', err);
      // Even if they deny, we might still want to let them join without stream
      setError('Could not access camera or microphone');
    }
  }, []);

  const stopStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
      setStream(null);
    }
  }, [stream]);

  const toggleAudio = useCallback(() => {
    if (stream) {
      const audioTrack = stream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsAudioEnabled(audioTrack.enabled);
      }
    } else {
      setIsAudioEnabled((prev) => !prev);
    }
  }, [stream]);

  const toggleVideo = useCallback(() => {
    if (stream) {
      // If we are screen sharing, toggling video might mean stopping screen share
      // or just pausing the screen track. For now, we just disable the current video track.
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsVideoEnabled(videoTrack.enabled);
      }
    } else {
      setIsVideoEnabled((prev) => !prev);
    }
  }, [stream]);

  const toggleScreenShare = useCallback(async (onScreenTrackReady: (track: MediaStreamTrack) => void) => {
    if (!stream) return;

    if (isScreenSharing) {
      // Stop screen sharing and revert to original video
      const currentVideoTrack = stream.getVideoTracks()[0];
      if (currentVideoTrack) {
        currentVideoTrack.stop();
        stream.removeTrack(currentVideoTrack);
      }
      
      const originalTrack = originalVideoTrackRef.current;
      if (originalTrack) {
        stream.addTrack(originalTrack);
        onScreenTrackReady(originalTrack);
      }
      
      setIsScreenSharing(false);
    } else {
      // Start screen sharing
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        const screenTrack = screenStream.getVideoTracks()[0];
        
        if (screenTrack) {
          const currentVideoTrack = stream.getVideoTracks()[0];
          if (currentVideoTrack) {
            stream.removeTrack(currentVideoTrack);
          }
          
          stream.addTrack(screenTrack);
          onScreenTrackReady(screenTrack);
          setIsScreenSharing(true);

          // Listen for native browser "Stop Sharing" button
          screenTrack.onended = () => {
            stream.removeTrack(screenTrack);
            const originalTrack = originalVideoTrackRef.current;
            if (originalTrack) {
              stream.addTrack(originalTrack);
              onScreenTrackReady(originalTrack);
            }
            setIsScreenSharing(false);
          };
        }
      } catch (err) {
        console.error('Error starting screen share:', err);
      }
    }
  }, [stream, isScreenSharing]);

  // Clean up on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [stream]);

  return {
    stream,
    isAudioEnabled,
    isVideoEnabled,
    isScreenSharing,
    error,
    startStream,
    stopStream,
    toggleAudio,
    toggleVideo,
    toggleScreenShare,
  };
};

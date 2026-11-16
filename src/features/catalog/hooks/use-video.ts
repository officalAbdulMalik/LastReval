"use client";

import { useEffect, useState, type RefObject } from "react";

/** Mirrors a <video> element's state into React and exposes its controls. */
export function useVideo(videoRef: RefObject<HTMLVideoElement | null>, fallbackDuration: number) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isBuffering, setIsBuffering] = useState(false);
  const [hasEnded, setHasEnded] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(fallbackDuration);
  const [isMuted, setIsMuted] = useState(false);
  const [hasMetadata, setHasMetadata] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handlers: Record<string, () => void> = {
      play: () => {
        setIsPlaying(true);
        setHasStarted(true);
        setHasEnded(false);
      },
      pause: () => setIsPlaying(false),
      ended: () => {
        setIsPlaying(false);
        setHasEnded(true);
      },
      waiting: () => setIsBuffering(true),
      playing: () => setIsBuffering(false),
      canplay: () => setIsBuffering(false),
      timeupdate: () => setCurrentTime(video.currentTime),
      loadedmetadata: () => {
        if (Number.isFinite(video.duration)) setDuration(video.duration);
        setHasMetadata(true);
        setHasError(false);
      },
      volumechange: () => setIsMuted(video.muted),
      error: () => {
        setHasError(true);
        setIsBuffering(false);
      },
    };

    for (const [event, handler] of Object.entries(handlers)) video.addEventListener(event, handler);
    // The element may have loaded before hydration attached these listeners.
    if (video.readyState >= HTMLMediaElement.HAVE_METADATA) handlers.loadedmetadata();
    if (video.error) handlers.error();
    return () => {
      for (const [event, handler] of Object.entries(handlers)) {
        video.removeEventListener(event, handler);
      }
    };
  }, [videoRef]);

  const toggle = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused || video.ended) {
      void video.play().catch(() => setIsPlaying(false));
    } else {
      video.pause();
    }
  };

  const play = () => {
    void videoRef.current?.play().catch(() => setIsPlaying(false));
  };

  const pause = () => videoRef.current?.pause();

  const seek = (seconds: number) => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = Math.min(Math.max(0, seconds), duration);
    setCurrentTime(video.currentTime);
  };

  const toggleMute = () => {
    const video = videoRef.current;
    if (video) video.muted = !video.muted;
  };

  const retry = () => {
    setHasError(false);
    videoRef.current?.load();
  };

  return {
    isPlaying,
    hasStarted,
    isBuffering,
    hasEnded,
    hasError,
    hasMetadata,
    currentTime,
    duration,
    isMuted,
    toggle,
    play,
    pause,
    seek,
    toggleMute,
    retry,
  };
}

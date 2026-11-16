"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/ui/icon";
import { usePauseOnHide } from "@/features/catalog/hooks/use-pause-on-hide";
import { useVideoSource } from "@/features/catalog/hooks/use-video-source";

type ShortVideoProps = {
  src: string;
  isActive: boolean;
  /** The feed-wide sound setting, so unmuting one clip keeps sound on for the next. */
  isMuted: boolean;
  onToggleMute: () => void;
};

/** Looping clip that plays only while its short is on screen. */
export function ShortVideo({ src, isActive, isMuted, onToggleMute }: ShortVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isReady, setIsReady] = useState(false);
  usePauseOnHide(videoRef);
  // Load a clip the first time it scrolls into view, then keep it for quick swipes back.
  const [hasBeenActive, setHasBeenActive] = useState(isActive);
  if (isActive && !hasBeenActive) setHasBeenActive(true);
  useVideoSource(videoRef, src, hasBeenActive);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isActive) void video.play().catch(() => undefined);
    else video.pause();
  }, [isActive]);

  return (
    <>
      <video
        ref={videoRef}
        muted={isMuted}
        loop
        playsInline
        preload={isActive ? "auto" : "none"}
        // HLS streams attach asynchronously; autoplay starts the active clip once it can play.
        autoPlay={isActive}
        onCanPlay={() => setIsReady(true)}
        className={`absolute inset-0 -z-10 size-full object-cover transition-opacity duration-500 ${
          isReady && isActive ? "opacity-100" : "opacity-0"
        }`}
      />
      <button
        type="button"
        onClick={onToggleMute}
        aria-label={isMuted ? "Unmute" : "Mute"}
        className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full bg-background/50 backdrop-blur-md focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Icon name={isMuted ? "volume-off" : "volume"} className="size-5" />
      </button>
    </>
  );
}

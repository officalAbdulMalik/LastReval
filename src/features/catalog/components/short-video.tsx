"use client";

import { useEffect, useRef, useState } from "react";

import { Icon } from "@/components/ui/icon";

type ShortVideoProps = {
  src: string;
  isActive: boolean;
};

/** Muted, looping clip that plays only while its short is on screen. */
export function ShortVideo({ src, isActive }: ShortVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isMuted, setIsMuted] = useState(true);
  const [isReady, setIsReady] = useState(false);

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
        src={src}
        muted={isMuted}
        loop
        playsInline
        preload={isActive ? "auto" : "none"}
        onCanPlay={() => setIsReady(true)}
        className={`absolute inset-0 -z-10 size-full object-cover transition-opacity duration-500 ${
          isReady && isActive ? "opacity-100" : "opacity-0"
        }`}
      />
      <button
        type="button"
        onClick={() => setIsMuted((muted) => !muted)}
        aria-label={isMuted ? "Unmute" : "Mute"}
        className="absolute top-4 right-4 flex size-11 items-center justify-center rounded-full bg-background/50 backdrop-blur-md focus-visible:outline-2 focus-visible:outline-accent"
      >
        <Icon name={isMuted ? "volume-off" : "volume"} className="size-5" />
      </button>
    </>
  );
}

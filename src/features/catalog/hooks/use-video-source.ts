"use client";

import { useEffect, type RefObject } from "react";

const HLS_MIME = "application/vnd.apple.mpegurl";
const HLS_EXTENSION = ".m3u8";

function isHls(src: string): boolean {
  return new URL(src, "https://placeholder.invalid").pathname.endsWith(HLS_EXTENSION);
}

/**
 * Attaches a video source to a `<video>`. Bunny's adaptive HLS streams play natively in Safari
 * and through hls.js elsewhere (loaded only when needed); plain files are set directly.
 * Nothing is fetched until `enabled` is true, so off-screen clips cost no bandwidth.
 */
export function useVideoSource(
  videoRef: RefObject<HTMLVideoElement | null>,
  src: string,
  enabled = true,
) {
  useEffect(() => {
    const video = videoRef.current;
    if (!video || !enabled) return;

    const detach = () => {
      video.removeAttribute("src");
      video.load();
    };

    if (!isHls(src) || video.canPlayType(HLS_MIME)) {
      video.src = src;
      return detach;
    }

    let cancelled = false;
    let destroy: (() => void) | undefined;
    void import("hls.js").then(({ default: Hls }) => {
      if (cancelled) return;
      if (!Hls.isSupported()) {
        video.src = src;
        return;
      }
      const hls = new Hls();
      hls.loadSource(src);
      hls.attachMedia(video);
      destroy = () => hls.destroy();
    });

    return () => {
      cancelled = true;
      destroy?.();
      detach();
    };
  }, [videoRef, src, enabled]);
}

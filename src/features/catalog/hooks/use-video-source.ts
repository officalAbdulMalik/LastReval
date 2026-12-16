"use client";

import { useEffect, type RefObject } from "react";

import { getOptionalIdToken } from "@/features/auth/services/auth.client";
import { videoIdFromPlaybackPath } from "@/features/media/constants";
import { getPlaybackUrlAction } from "@/features/media/actions/playback.actions";

const HLS_MIME = "application/vnd.apple.mpegurl";
const HLS_EXTENSION = ".m3u8";

function isHls(src: string): boolean {
  return new URL(src, "https://placeholder.invalid").pathname.endsWith(HLS_EXTENSION);
}

/**
 * Uploaded videos need a signed, short-lived address from the server (full length with a pass,
 * the free preview without); plain files play as they are.
 */
async function resolveSource(src: string): Promise<string> {
  const videoId = videoIdFromPlaybackPath(src);
  if (!videoId) return src;
  const result = await getPlaybackUrlAction({ videoId, idToken: await getOptionalIdToken() });
  if (!result.ok) throw new Error(result.error);
  return result.data;
}

/**
 * Attaches a video source to a `<video>`. Adaptive HLS streams play natively in Safari and
 * through hls.js elsewhere (loaded only when needed); plain files are set directly.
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

    let cancelled = false;
    let destroy: (() => void) | undefined;

    const attach = async () => {
      const url = await resolveSource(src);
      if (cancelled) return;
      if (!isHls(url) || video.canPlayType(HLS_MIME)) {
        video.src = url;
        return;
      }
      const { default: Hls } = await import("hls.js");
      if (cancelled) return;
      if (!Hls.isSupported()) {
        video.src = url;
        return;
      }
      const hls = new Hls();
      hls.loadSource(url);
      hls.attachMedia(video);
      destroy = () => hls.destroy();
    };

    attach().catch(() => {
      // No playable address: let the player show its "can't play" state.
      if (!cancelled) video.dispatchEvent(new Event("error"));
    });

    return () => {
      cancelled = true;
      destroy?.();
      video.removeAttribute("src");
      video.load();
    };
  }, [videoRef, src, enabled]);
}

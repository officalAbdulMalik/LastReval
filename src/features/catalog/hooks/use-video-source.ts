"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

import type HlsType from "hls.js";

import {
  getPlayback,
  getVideo,
  StreamApiError,
} from "@/features/streaming/services/stream-api.client";
import { streamVideoIdOf } from "@/features/streaming/source";

const HLS_MIME = "application/vnd.apple.mpegurl";
const HLS_EXTENSION = ".m3u8";
/** Seconds of video hls.js buffers ahead. */
const MAX_BUFFER_SECONDS = 30;
/** hls.js's value for "pick the quality automatically". */
export const AUTO_QUALITY = -1;

const HTTP_UNAUTHORIZED = 401;
const HTTP_FORBIDDEN = 403;
const HTTP_NOT_FOUND = 404;
const HTTP_CONFLICT = 409;

/** Why a video can't play: the viewer must sign in, may not watch it, it isn't ready, or failed. */
export type SourceProblem = "sign-in" | "no-access" | "preparing" | "missing" | "error";

export type QualityLevel = { index: number; label: string };

export type SourceInfo = {
  problem: SourceProblem | null;
  orientation: "portrait" | "landscape" | "square" | null;
  /** Free for everyone (teasers and videos marked free): no pass or preview limit applies. */
  isFree: boolean;
  /** Manual qualities; empty where the browser picks them itself (Safari's native HLS). */
  levels: QualityLevel[];
  currentLevel: number;
  setLevel: (index: number) => void;
};

function isHls(src: string): boolean {
  return new URL(src, "https://placeholder.invalid").pathname.endsWith(HLS_EXTENSION);
}

function problemFor(error: unknown): SourceProblem {
  if (!(error instanceof StreamApiError)) return "error";
  if (error.status === HTTP_UNAUTHORIZED) return "sign-in";
  if (error.status === HTTP_FORBIDDEN) return "no-access";
  if (error.status === HTTP_CONFLICT) return "preparing";
  if (error.status === HTTP_NOT_FOUND) return "missing";
  return "error";
}

/**
 * Menu entries for hls.js levels, smallest first. They're named like the streaming API names its
 * renditions (1080p…240p) when the counts match; otherwise by the picture's shorter side.
 */
function qualityLevels(
  levels: readonly { width: number; height: number }[],
  resolutions: readonly number[],
): QualityLevel[] {
  const bySize = levels
    .map((level, index) => ({ index, size: Math.min(level.width, level.height) }))
    .toSorted((a, b) => a.size - b.size);
  const names = resolutions.length === levels.length ? resolutions.toSorted((a, b) => a - b) : null;
  return bySize.map(({ index, size }, rank) => ({ index, label: `${names?.[rank] ?? size}p` }));
}

const IDLE: Omit<SourceInfo, "setLevel"> = {
  problem: null,
  orientation: null,
  isFree: false,
  levels: [],
  currentLevel: AUTO_QUALITY,
};

/**
 * Attaches a video to a `<video>`. Streaming API videos (`stream:<id>`) get a fresh signed HLS
 * address on every open and play through hls.js, or natively where hls.js can't run; plain files
 * are set directly. Nothing is fetched until `enabled` is true, so off-screen clips cost no bandwidth.
 */
export function useVideoSource(
  videoRef: RefObject<HTMLVideoElement | null>,
  src: string,
  enabled = true,
): SourceInfo {
  // Keyed by source, so switching videos starts from a clean slate.
  const [state, setState] = useState<{ src: string; info: Omit<SourceInfo, "setLevel"> }>({
    src,
    info: IDLE,
  });
  const hlsRef = useRef<HlsType | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !enabled) return;

    let cancelled = false;
    let destroy: (() => void) | undefined;
    const update = (patch: Partial<Omit<SourceInfo, "setLevel">>) => {
      if (cancelled) return;
      setState((current) => ({
        src,
        info: { ...(current.src === src ? current.info : IDLE), ...patch },
      }));
    };
    const fail = (problem: SourceProblem) => {
      update({ problem });
      // Let the player show its "can't play" state as well.
      if (!cancelled && problem === "error") video.dispatchEvent(new Event("error"));
    };

    const videoId = streamVideoIdOf(src);

    let resolutions: readonly number[] = [];

    /** The address to play: a fresh signed one for streaming API videos. */
    const resolve = async (): Promise<string> => {
      if (!videoId) return src;
      const playback = await getPlayback(videoId);
      resolutions = playback.resolutions ?? [];
      update({ orientation: playback.orientation ?? null });
      return playback.playbackUrl;
    };

    const attach = async () => {
      if (videoId) {
        // Whether it's free decides if the pass and free-preview rules apply.
        void getVideo(videoId).then(
          (meta) => update({ isFree: meta.isFree || meta.type === "teaser" }),
          () => undefined,
        );
      }
      const url = await resolve();
      if (cancelled) return;

      if (!isHls(url)) {
        video.src = url;
        return;
      }

      // hls.js wherever the browser supports it (adaptive quality, manual choice, recovery).
      // Some browsers claim native HLS but can't play these streams, so native playback is
      // only the fallback, for devices without Media Source support (older iPhones).
      const { default: Hls } = await import("hls.js");
      if (cancelled) return;
      if (!Hls.isSupported()) {
        if (!video.canPlayType(HLS_MIME)) {
          fail("error");
          return;
        }
        let refreshed = false;
        // Native HLS: if the signed address expired during a long pause, get a new one once.
        const onNativeError = () => {
          if (!videoId || refreshed) return;
          refreshed = true;
          const resumeAt = video.currentTime;
          resolve().then(
            (fresh) => {
              if (cancelled) return;
              video.src = fresh;
              video.currentTime = resumeAt;
            },
            (error: unknown) => fail(problemFor(error)),
          );
        };
        video.addEventListener("error", onNativeError);
        destroy = () => video.removeEventListener("error", onNativeError);
        video.src = url;
        return;
      }

      const hls = new Hls({ maxBufferLength: MAX_BUFFER_SECONDS });
      hlsRef.current = hls;
      let refreshedUrl = false;
      let recoveredMedia = false;

      hls.on(Hls.Events.MANIFEST_PARSED, (_event, data) => {
        update({ levels: qualityLevels(data.levels, resolutions) });
      });
      hls.on(Hls.Events.LEVEL_SWITCHED, () =>
        update({ currentLevel: hls.autoLevelEnabled ? AUTO_QUALITY : hls.currentLevel }),
      );
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal) return;
        if (data.type === Hls.ErrorTypes.NETWORK_ERROR && videoId && !refreshedUrl) {
          // Usually an expired address after a long pause: get a new one and carry on.
          refreshedUrl = true;
          const resumeAt = video.currentTime;
          resolve().then(
            (fresh) => {
              if (cancelled) return;
              hls.loadSource(fresh);
              hls.once(Hls.Events.MANIFEST_PARSED, () => {
                video.currentTime = resumeAt;
              });
            },
            (error: unknown) => fail(problemFor(error)),
          );
          return;
        }
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !recoveredMedia) {
          recoveredMedia = true;
          hls.recoverMediaError();
          return;
        }
        fail("error");
      });

      hls.loadSource(url);
      hls.attachMedia(video);
      destroy = () => {
        hls.destroy();
        hlsRef.current = null;
      };
    };

    attach().catch((error: unknown) => fail(problemFor(error)));

    return () => {
      cancelled = true;
      destroy?.();
      video.removeAttribute("src");
      video.load();
    };
  }, [videoRef, src, enabled]);

  const setLevel = useCallback((index: number) => {
    const hls = hlsRef.current;
    if (!hls) return;
    hls.currentLevel = index;
    setState((current) => ({ ...current, info: { ...current.info, currentLevel: index } }));
  }, []);

  return { ...(state.src === src ? state.info : IDLE), setLevel };
}

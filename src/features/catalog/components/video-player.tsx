"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { Icon } from "@/components/ui/icon";
import { PlayerControls } from "@/features/catalog/components/player-controls";
import { usePauseOnHide } from "@/features/catalog/hooks/use-pause-on-hide";
import { useVideo } from "@/features/catalog/hooks/use-video";
import { SourceProblemOverlay } from "@/features/catalog/components/source-problem-overlay";
import { useVideoSource } from "@/features/catalog/hooks/use-video-source";
import { formatClock } from "@/lib/format-duration";
import { cn } from "@/lib/utils";

const SKIP_SECONDS = 10;
const HIDE_CONTROLS_MS = 2500;
const PROGRESS_EVERY_SECONDS = 15;
/** Don't resume into the last few seconds; start over instead. */
const RESUME_TAIL_SECONDS = 5;
/** Longer jumps between time updates are seeks, not watching, so they use no preview time. */
const MAX_WATCH_STEP_SECONDS = 1.5;

/** The free preview for viewers without a pass: one allowance shared by every video. */
type Preview = {
  remainingSeconds: number;
  /** Seconds just watched. */
  onUse: (seconds: number) => void;
  /** The allowance ran out, or the viewer tried to play with none left. */
  onEnded: () => void;
};

type VideoPlayerProps = {
  title: string;
  subtitle?: string;
  src: string;
  durationSeconds: number;
  /** Artwork shown until playback starts. */
  poster: ReactNode;
  credit?: string;
  next?: { href: string; label: string };
  /** Resume position in seconds. */
  startAt?: number;
  /** Called every few seconds while playing, and on pause/end. */
  onProgress?: (positionSeconds: number, durationSeconds: number) => void;
  /** Omit for no limit. At zero left, playback stops and `lockedOverlay` shows. */
  preview?: Preview;
  /** Shown over the video once the free preview is used up. */
  lockedOverlay?: ReactNode;
};

export function VideoPlayer(props: VideoPlayerProps) {
  const {
    title,
    subtitle,
    src,
    poster,
    credit,
    next,
    startAt,
    onProgress,
    preview,
    lockedOverlay,
  } = props;
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const lastReported = useRef(0);
  const hasResumed = useRef(false);
  const lastTime = useRef<number | null>(null);
  const wasLocked = useRef(false);
  const video = useVideo(videoRef, props.durationSeconds);
  usePauseOnHide(videoRef);
  const source = useVideoSource(videoRef, src);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === frameRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const { duration, currentTime, isPlaying, hasStarted, hasEnded, hasMetadata, pause, seek } =
    video;
  // Free videos (teasers, or ones marked free) skip the pass and free-preview rules.
  const activePreview = source.isFree ? undefined : preview;
  const isLocked = activePreview !== undefined && activePreview.remainingSeconds <= 0;
  const onPreviewUse = activePreview?.onUse;
  const onPreviewEnded = activePreview?.onEnded;
  const blockingProblem = source.problem && source.problem !== "error" ? source.problem : null;
  const isPortrait = source.orientation === "portrait";

  // Count only time actually watched against the free preview.
  useEffect(() => {
    const last = lastTime.current;
    lastTime.current = currentTime;
    if (!onPreviewUse || !isPlaying || last === null) return;
    const watched = currentTime - last;
    if (watched > 0 && watched <= MAX_WATCH_STEP_SECONDS) onPreviewUse(watched);
  }, [currentTime, isPlaying, onPreviewUse]);

  // The preview ran out: stop, leave fullscreen so the page's dialog can show, and tell the page.
  useEffect(() => {
    if (isLocked && isPlaying) pause();
  }, [isLocked, isPlaying, pause]);
  useEffect(() => {
    if (isLocked && !wasLocked.current) {
      if (document.fullscreenElement) void document.exitFullscreen();
      onPreviewEnded?.();
    }
    wasLocked.current = isLocked;
  }, [isLocked, onPreviewEnded]);

  const toggle = isLocked ? () => onPreviewEnded?.() : video.toggle;

  // Resume once, as soon as the real duration is known.
  useEffect(() => {
    if (hasResumed.current || !startAt || !hasMetadata) return;
    hasResumed.current = true;
    // Never jump once the viewer has already pressed play.
    if (hasStarted || startAt >= duration - RESUME_TAIL_SECONDS) return;
    seek(startAt);
  }, [startAt, duration, hasStarted, hasMetadata, seek]);

  // Also report when the viewer leaves the tab or the player closes.
  useEffect(() => {
    const element = videoRef.current;
    if (!onProgress || !element) return;
    const report = () => {
      if (element.currentTime > 0) onProgress(element.currentTime, element.duration || 0);
    };
    const onVisibility = () => {
      if (document.visibilityState === "hidden") report();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      report();
    };
  }, [onProgress]);

  // Report progress periodically while playing, and whenever playback stops.
  useEffect(() => {
    if (!onProgress || duration <= 0 || currentTime <= 0) return;
    const stopped = !isPlaying;
    if (stopped || Math.abs(currentTime - lastReported.current) >= PROGRESS_EVERY_SECONDS) {
      lastReported.current = currentTime;
      onProgress(hasEnded ? duration : currentTime, duration);
    }
  }, [currentTime, duration, isPlaying, hasEnded, onProgress]);

  const revealControls = () => {
    setShowControls(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => setShowControls(false), HIDE_CONTROLS_MS);
  };

  const toggleFullscreen = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frameRef.current?.requestFullscreen();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (isLocked) return;
    const actions: Record<string, () => void> = {
      " ": toggle,
      k: toggle,
      ArrowLeft: () => seek(video.currentTime - SKIP_SECONDS),
      ArrowRight: () => seek(video.currentTime + SKIP_SECONDS),
      m: video.toggleMute,
      f: toggleFullscreen,
    };
    const action = actions[event.key];
    if (!action || event.target instanceof HTMLInputElement) return;
    event.preventDefault();
    action();
    revealControls();
  };

  const controlsVisible = showControls || !video.isPlaying;

  return (
    <figure className="flex flex-col gap-2">
      <div
        ref={frameRef}
        tabIndex={0}
        role="region"
        aria-label={`Video player: ${title}`}
        onKeyDown={onKeyDown}
        onMouseMove={revealControls}
        onTouchStart={revealControls}
        className={cn(
          "group/player relative isolate w-full overflow-hidden rounded-2xl bg-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:rounded-3xl",
          // Most LastReveal titles are vertical short dramas: give them a full-height 9:16 frame.
          isPortrait && !isFullscreen ? "mx-auto aspect-9/16 max-w-sm sm:max-w-md" : "aspect-video",
          isFullscreen && "rounded-none sm:rounded-none",
          !controlsVisible && "cursor-none",
        )}
      >
        <div
          aria-hidden="true"
          className={cn(
            "absolute inset-0 -z-10 transition-opacity duration-500",
            video.hasStarted && "opacity-0",
          )}
        >
          {poster}
        </div>
        <video
          ref={videoRef}
          preload="metadata"
          playsInline
          onClick={toggle}
          className={cn(
            "absolute inset-0 size-full object-contain transition-opacity duration-500",
            video.hasStarted ? "opacity-100" : "opacity-0",
          )}
        />

        {video.isBuffering && !video.hasError ? (
          <span
            role="status"
            aria-label="Loading video"
            className="pointer-events-none absolute top-1/2 left-1/2 size-14 -translate-1/2 animate-spin rounded-full border-4 border-foreground/20 border-t-accent"
          />
        ) : null}

        {video.hasError ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-black/80 p-6 text-center">
            <p className="font-semibold">This video couldn’t load.</p>
            <button
              type="button"
              onClick={video.retry}
              className="rounded-full bg-accent px-5 py-2.5 font-extrabold text-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Try again
            </button>
          </div>
        ) : null}

        {activePreview && !isLocked && video.hasStarted ? (
          <span className="pointer-events-none absolute top-3 left-3 z-10 rounded-full bg-background/70 px-3 py-1 text-xs font-bold backdrop-blur-md sm:top-5 sm:left-5">
            Free preview · {formatClock(activePreview.remainingSeconds)} left
          </span>
        ) : null}

        {isLocked ? lockedOverlay : null}
        {blockingProblem ? <SourceProblemOverlay problem={blockingProblem} /> : null}

        {!isLocked &&
        !blockingProblem &&
        !video.isPlaying &&
        !video.isBuffering &&
        !video.hasError ? (
          <button
            type="button"
            onClick={video.toggle}
            aria-label={video.hasEnded ? "Replay" : "Play"}
            className="absolute top-1/2 left-1/2 flex size-16 -translate-1/2 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-2xl shadow-accent/30 transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:size-20"
          >
            <Icon name={video.hasEnded ? "rotate-ccw" : "play"} className="size-7 sm:size-8" />
          </button>
        ) : null}

        {video.hasEnded && next ? (
          <Link
            href={next.href}
            className="absolute right-3 bottom-24 flex items-center gap-3 rounded-2xl border border-foreground/20 bg-background/85 px-4 py-3 backdrop-blur-md transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent sm:right-6 sm:bottom-28 sm:px-5 sm:py-4"
          >
            <Icon name="skip-next" className="size-5 text-accent" />
            <span className="flex flex-col text-left">
              <span className="text-xs font-bold tracking-wide text-soft uppercase">Up next</span>
              <span className="text-sm font-bold sm:text-base">{next.label}</span>
            </span>
          </Link>
        ) : null}

        <PlayerControls
          visible={controlsVisible}
          title={title}
          subtitle={subtitle}
          isPlaying={video.isPlaying}
          currentTime={video.currentTime}
          durationSeconds={video.duration}
          isMuted={video.isMuted}
          isFullscreen={isFullscreen}
          nextHref={next?.href}
          onToggle={toggle}
          onSeek={seek}
          onSkip={(direction) => seek(video.currentTime + direction * SKIP_SECONDS)}
          onToggleMute={video.toggleMute}
          onToggleFullscreen={toggleFullscreen}
          quality={
            source.levels.length > 1
              ? { levels: source.levels, current: source.currentLevel, onChange: source.setLevel }
              : undefined
          }
        />
      </div>
      {credit ? <figcaption className="text-xs text-muted">{credit}</figcaption> : null}
    </figure>
  );
}

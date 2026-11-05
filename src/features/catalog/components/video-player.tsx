"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { Icon } from "@/components/ui/icon";
import { PlayerControls } from "@/features/catalog/components/player-controls";
import { useVideo } from "@/features/catalog/hooks/use-video";
import { cn } from "@/lib/utils";

const SKIP_SECONDS = 10;
const HIDE_CONTROLS_MS = 2500;
const PROGRESS_EVERY_SECONDS = 10;
/** Don't resume into the last few seconds; start over instead. */
const RESUME_TAIL_SECONDS = 5;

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
};

export function VideoPlayer(props: VideoPlayerProps) {
  const { title, subtitle, src, poster, credit, next, startAt, onProgress } = props;
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hideTimer = useRef<number | undefined>(undefined);
  const lastReported = useRef(0);
  const hasResumed = useRef(false);
  const video = useVideo(videoRef, props.durationSeconds);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showControls, setShowControls] = useState(true);

  useEffect(() => {
    const onChange = () => setIsFullscreen(document.fullscreenElement === frameRef.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  // Resume once, as soon as the real duration is known.
  const { duration, currentTime, isPlaying, hasEnded, hasStarted, hasMetadata, seek } = video;
  useEffect(() => {
    if (hasResumed.current || !startAt || !hasMetadata) return;
    hasResumed.current = true;
    // Never jump once the viewer has already pressed play.
    if (!hasStarted && startAt < duration - RESUME_TAIL_SECONDS) seek(startAt);
  }, [startAt, duration, hasStarted, hasMetadata, seek]);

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
    const actions: Record<string, () => void> = {
      " ": video.toggle,
      k: video.toggle,
      ArrowLeft: () => video.seek(video.currentTime - SKIP_SECONDS),
      ArrowRight: () => video.seek(video.currentTime + SKIP_SECONDS),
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
          "group/player relative isolate aspect-video w-full overflow-hidden rounded-2xl bg-black focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:rounded-3xl",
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
          src={src}
          preload="metadata"
          playsInline
          onClick={video.toggle}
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

        {!video.isPlaying && !video.isBuffering && !video.hasError ? (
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
          onToggle={video.toggle}
          onSeek={video.seek}
          onSkip={(direction) => video.seek(video.currentTime + direction * SKIP_SECONDS)}
          onToggleMute={video.toggleMute}
          onToggleFullscreen={toggleFullscreen}
        />
      </div>
      {credit ? <figcaption className="text-xs text-muted">{credit}</figcaption> : null}
    </figure>
  );
}

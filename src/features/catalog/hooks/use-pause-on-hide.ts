"use client";

import { useLayoutEffect, type RefObject } from "react";

/**
 * Pauses a video when its page is hidden or unmounted.
 *
 * With `cacheComponents`, Next.js keeps recently visited pages mounted but hidden (React
 * `<Activity>`), so a `<video>` would keep playing — and be heard — after the viewer navigates
 * to another video. Layout-effect cleanups run synchronously when Activity hides a page.
 */
export function usePauseOnHide(videoRef: RefObject<HTMLVideoElement | null>) {
  useLayoutEffect(() => {
    const video = videoRef.current;
    return () => video?.pause();
  }, [videoRef]);
}

"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useAuth } from "@/features/auth/hooks/use-auth";
import {
  accountUsageStore,
  browserUsageStore,
  PREVIEW_WINDOW_MS,
} from "@/features/billing/services/preview-usage.client";
import type { PreviewUsage } from "@/features/billing/types";
import { freePreviewSeconds } from "@/lib/env";

/** Seconds of viewing between saves; the rest is saved when the viewer leaves. */
const SAVE_EVERY_SECONDS = 5;
const BROWSER_KEY = "browser";

export type PreviewAllowance =
  | { status: "loading" }
  | {
      status: "ready";
      remainingSeconds: number;
      /** When the free minutes refill; null until the first one is used. */
      refillsAt: Date | null;
      /** Records seconds just watched without a pass. */
      use: (seconds: number) => void;
    };

/** Usage from an earlier, finished window counts as none. Reads the clock: callbacks only. */
function current(usage: PreviewUsage | null): PreviewUsage | null {
  return usage && Date.now() - usage.windowStart < PREVIEW_WINDOW_MS ? usage : null;
}

/** Two copies of the same viewer's usage (this page's and the saved one) combined. */
function merge(local: PreviewUsage | null, saved: PreviewUsage | null): PreviewUsage | null {
  if (!local || !saved) return local ?? saved;
  if (local.windowStart !== saved.windowStart) {
    return local.windowStart > saved.windowStart ? local : saved;
  }
  return { ...local, usedSeconds: Math.max(local.usedSeconds, saved.usedSeconds) };
}

/**
 * The free-preview minutes left for viewers without a pass: one allowance shared by every film
 * and episode, refilled 24 hours after it starts. Kept on the account when signed in, otherwise
 * in this browser.
 */
export function usePreviewAllowance(): PreviewAllowance {
  const { status: authStatus, user } = useAuth();
  const key = user?.uid ?? (authStatus === "loading" ? null : BROWSER_KEY);
  const store = useMemo(() => {
    if (key === null) return null;
    return key === BROWSER_KEY ? browserUsageStore() : accountUsageStore(key);
  }, [key]);

  const [loaded, setLoaded] = useState<{ key: string; usage: PreviewUsage | null } | null>(null);
  const usageRef = useRef<PreviewUsage | null>(null);
  const savedRef = useRef<PreviewUsage | null>(null);

  useEffect(() => {
    if (!store || key === null) return;
    usageRef.current = null;
    savedRef.current = null;
    const unsubscribe = store.subscribe(
      (saved) => {
        savedRef.current = saved;
        const usage = current(merge(usageRef.current, saved));
        usageRef.current = usage;
        setLoaded({ key, usage });
      },
      // If usage can't load, count from zero rather than block the preview.
      () => setLoaded({ key, usage: current(usageRef.current) }),
    );
    // Keep what was watched since the last save when the viewer leaves or switches account.
    const flush = () => {
      const usage = usageRef.current;
      if (usage && usage !== savedRef.current) void store.save(usage).catch(() => undefined);
    };
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
      unsubscribe();
    };
  }, [store, key]);

  const use = useCallback(
    (seconds: number) => {
      if (!store || key === null) return;
      const before = current(usageRef.current);
      const usage: PreviewUsage = before
        ? {
            ...before,
            usedSeconds: Math.min(freePreviewSeconds, before.usedSeconds + seconds),
          }
        : { windowStart: Date.now(), usedSeconds: Math.min(freePreviewSeconds, seconds) };
      usageRef.current = usage;
      setLoaded({ key, usage });

      const saved = savedRef.current;
      const due =
        !saved ||
        saved.windowStart !== usage.windowStart ||
        usage.usedSeconds - saved.usedSeconds >= SAVE_EVERY_SECONDS ||
        usage.usedSeconds >= freePreviewSeconds;
      if (!due) return;
      savedRef.current = usage;
      void store.save(usage).catch(() => undefined);
    },
    [store, key],
  );

  // Refill on time, without a reload, once the window is over.
  const windowStart = loaded?.usage?.windowStart;
  useEffect(() => {
    if (windowStart === undefined || key === null) return;
    const timer = window.setTimeout(
      () => {
        usageRef.current = null;
        setLoaded({ key, usage: null });
      },
      Math.max(0, windowStart + PREVIEW_WINDOW_MS - Date.now()),
    );
    return () => window.clearTimeout(timer);
  }, [windowStart, key]);

  if (key === null || loaded?.key !== key) return { status: "loading" };
  const { usage } = loaded;
  return {
    status: "ready",
    remainingSeconds: Math.max(0, freePreviewSeconds - (usage?.usedSeconds ?? 0)),
    refillsAt: usage ? new Date(usage.windowStart + PREVIEW_WINDOW_MS) : null,
    use,
  };
}

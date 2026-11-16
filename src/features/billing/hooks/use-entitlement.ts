"use client";

import { useEffect, useState } from "react";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { subscribeToEntitlement } from "@/features/billing/services/entitlement.client";
import type { Entitlement, EntitlementState } from "@/features/billing/types";

/** setTimeout's longest delay; longer passes are simply checked again when it fires. */
const MAX_TIMER_MS = 2_147_483_647;

/**
 * The pass as last loaded, with the time it was checked. The clock is read only in callbacks
 * (never while rendering), so pages can still be prerendered.
 */
type Snapshot = { entitlement: Entitlement | null; checkedAt: number };

/** The signed-in viewer's pass, kept live. Signed-out viewers have none. */
export function useEntitlement(): EntitlementState {
  const { status: authStatus, user } = useAuth();
  const uid = user?.uid;
  const [snapshot, setSnapshot] = useState<Snapshot | undefined>(undefined);

  useEffect(() => {
    if (!uid) return;
    return subscribeToEntitlement(
      uid,
      (entitlement) => setSnapshot({ entitlement, checkedAt: Date.now() }),
      // A pass that fails to load shouldn't block anyone from the free preview.
      () => setSnapshot({ entitlement: null, checkedAt: Date.now() }),
    );
  }, [uid]);

  // Re-check when the pass runs out, so access ends on time without a reload.
  const expiresAt = snapshot?.entitlement?.expiresAt.getTime();
  const checkedAt = snapshot?.checkedAt ?? 0;
  useEffect(() => {
    if (expiresAt === undefined || expiresAt <= checkedAt) return;
    const timer = window.setTimeout(
      () => setSnapshot((current) => current && { ...current, checkedAt: Date.now() }),
      Math.min(expiresAt - checkedAt, MAX_TIMER_MS),
    );
    return () => window.clearTimeout(timer);
  }, [expiresAt, checkedAt]);

  if (authStatus === "loading") return { status: "loading" };
  if (!uid) return { status: "none" };
  if (snapshot === undefined) return { status: "loading" };
  const { entitlement } = snapshot;
  if (entitlement === null) return { status: "none" };
  return entitlement.expiresAt.getTime() > snapshot.checkedAt
    ? { status: "active", entitlement }
    : { status: "expired", entitlement };
}

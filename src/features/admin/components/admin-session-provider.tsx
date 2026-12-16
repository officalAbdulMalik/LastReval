"use client";

import { createContext, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";

import { useAuth } from "@/features/auth/hooks/use-auth";
import { hasAdminClaim } from "@/features/auth/services/auth.client";
import { streamApiUrl } from "@/lib/env";

/** Why video uploads and management are off, or null when they work. */
export type VideoAccessProblem = "checking" | "not-configured" | "no-claim";

type AdminSession = {
  /** True when the server can store backdrop images. */
  imageUploadsEnabled: boolean;
  /** True when this account may upload and manage videos on the streaming API. */
  uploadsEnabled: boolean;
  videoProblem: VideoAccessProblem | null;
  /** Fetches a fresh token, picking up an admin claim added since sign-in. */
  recheckAccess: () => Promise<void>;
};

export const AdminSessionContext = createContext<AdminSession>({
  imageUploadsEnabled: false,
  uploadsEnabled: false,
  videoProblem: "checking",
  recheckAccess: async () => undefined,
});

/**
 * Admin-wide state. The streaming API accepts admin calls only from tokens with the
 * `admin: true` claim, so video features follow that claim; the API checks it again itself.
 */
type AdminSessionProviderProps = {
  imageUploadsEnabled: boolean;
  children: ReactNode;
};

export function AdminSessionProvider({ imageUploadsEnabled, children }: AdminSessionProviderProps) {
  const { user } = useAuth();
  const uid = user?.uid;
  const [claim, setClaim] = useState<{ uid: string; admin: boolean } | null>(null);

  useEffect(() => {
    if (!uid || !streamApiUrl) return;
    let cancelled = false;
    hasAdminClaim().then(
      (admin) => !cancelled && setClaim({ uid, admin }),
      () => !cancelled && setClaim({ uid, admin: false }),
    );
    return () => {
      cancelled = true;
    };
  }, [uid]);

  const recheckAccess = useCallback(async () => {
    if (!uid) return;
    const admin = await hasAdminClaim(true).catch(() => false);
    setClaim({ uid, admin });
  }, [uid]);

  const value = useMemo<AdminSession>(() => {
    let videoProblem: VideoAccessProblem | null = null;
    if (!streamApiUrl) videoProblem = "not-configured";
    else if (!claim || claim.uid !== uid) videoProblem = "checking";
    else if (!claim.admin) videoProblem = "no-claim";
    return {
      imageUploadsEnabled,
      uploadsEnabled: videoProblem === null,
      videoProblem,
      recheckAccess,
    };
  }, [claim, uid, recheckAccess, imageUploadsEnabled]);

  return <AdminSessionContext value={value}>{children}</AdminSessionContext>;
}

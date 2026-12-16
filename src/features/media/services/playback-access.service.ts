import "server-only";

import { readEntitlement } from "@/features/billing/services/entitlement.service";
import { viewerFromToken } from "@/features/billing/services/viewer.service";
import { playbackPathFor } from "@/features/media/constants";
import { MediaError } from "@/features/media/services/media-error";
import { createPlaybackToken } from "@/features/media/services/playback-token.service";
import { getVideoRecord } from "@/features/media/services/video-record.service";
import { freePreviewSeconds } from "@/lib/env";

async function hasActivePass(idToken: string | null): Promise<boolean> {
  if (!idToken) return false;
  const viewer = await viewerFromToken(idToken);
  if (!viewer) return false;
  const entitlement = await readEntitlement(viewer.uid);
  return entitlement !== null && entitlement.expiresAt.getTime() > Date.now();
}

/**
 * A signed playback address for this viewer. Shorts and viewers with a pass get the whole video;
 * everyone else gets a playlist that ends after the free preview.
 */
export async function getPlaybackUrl(input: {
  videoId: string;
  idToken: string | null;
}): Promise<string> {
  const record = await getVideoRecord(input.videoId);
  if (!record || record.status !== "ready") throw new MediaError("This video isn’t available.");

  const fullAccess = record.access === "free" || (await hasActivePass(input.idToken));
  const token = createPlaybackToken({
    videoId: input.videoId,
    limitSeconds: fullAccess ? null : freePreviewSeconds,
  });
  return `${playbackPathFor(input.videoId)}?t=${encodeURIComponent(token)}`;
}

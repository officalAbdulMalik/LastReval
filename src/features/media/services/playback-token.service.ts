import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { z } from "zod";

import { mediaSettings } from "@/lib/server-env";

/** How long a playback link works. Long enough to finish a film, short enough to be useless when shared. */
const TOKEN_LIFETIME_SECONDS = 4 * 60 * 60;
const MS_PER_SECOND = 1000;

const claimsSchema = z.object({
  /** Video id. */
  v: z.string(),
  /** Seconds of the video the holder may watch; null for all of it. */
  l: z.number().positive().nullable(),
  /** Expiry, Unix seconds. */
  e: z.number().int(),
});

export type PlaybackClaims = { videoId: string; limitSeconds: number | null; expiresAt: Date };

function sign(payload: string, secret: string): string {
  return createHmac("sha256", secret).update(payload).digest("base64url");
}

/** A token that lets its holder fetch this video's playlists until it expires. */
export function createPlaybackToken(input: {
  videoId: string;
  limitSeconds: number | null;
}): string {
  if (!mediaSettings) throw new Error("Playback isn't set up");
  const expires = Math.floor(Date.now() / MS_PER_SECOND) + TOKEN_LIFETIME_SECONDS;
  const payload = Buffer.from(
    JSON.stringify({ v: input.videoId, l: input.limitSeconds, e: expires }),
  ).toString("base64url");
  return `${payload}.${sign(payload, mediaSettings.playbackSecret)}`;
}

/** The token's claims, or null if it was forged, altered, expired or is for another video. */
export function verifyPlaybackToken(token: string, videoId: string): PlaybackClaims | null {
  if (!mediaSettings) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;

  const expected = Buffer.from(sign(payload, mediaSettings.playbackSecret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;

  let decoded: unknown;
  try {
    decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
  } catch {
    return null;
  }
  const claims = claimsSchema.safeParse(decoded);
  if (!claims.success || claims.data.v !== videoId) return null;

  const expiresAt = new Date(claims.data.e * MS_PER_SECOND);
  if (expiresAt.getTime() <= Date.now()) return null;
  return { videoId, limitSeconds: claims.data.l, expiresAt };
}

import type { NextRequest } from "next/server";

import { VIDEO_ID_PATTERN } from "@/features/media/constants";
import { verifyPlaybackToken } from "@/features/media/services/playback-token.service";
import { buildPlaylist, isPlaylistPath } from "@/features/media/services/playlist.service";

const HLS_CONTENT_TYPE = "application/vnd.apple.mpegurl";

function textResponse(status: number, body: string): Response {
  return new Response(body, { status, headers: { "Cache-Control": "no-store" } });
}

/**
 * Serves a video's HLS playlists to a holder of a valid playback token (from
 * `getPlaybackUrlAction`). Segment links inside are signed and expire with the token.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ videoId: string; path: string[] }> },
): Promise<Response> {
  const { videoId, path: segments } = await params;
  const path = segments.join("/");
  if (!VIDEO_ID_PATTERN.test(videoId) || !isPlaylistPath(path)) {
    return textResponse(404, "Not found");
  }

  const token = request.nextUrl.searchParams.get("t");
  const claims = token ? verifyPlaybackToken(token, videoId) : null;
  if (!token || !claims) return textResponse(403, "This playback link has expired.");

  try {
    const playlist = await buildPlaylist({ path, token, claims });
    if (playlist === null) return textResponse(404, "Not found");
    return new Response(playlist, {
      headers: { "Content-Type": HLS_CONTENT_TYPE, "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("Serving a playlist failed", videoId, path, error);
    return textResponse(500, "Playback failed");
  }
}

/**
 * Catalogue entries point the player at a source string. Videos hosted by the streaming API are
 * stored as `stream:<videoId>`; anything else is a plain file URL.
 */
const STREAM_PREFIX = "stream:";

export function streamSourceFor(videoId: string): string {
  return `${STREAM_PREFIX}${videoId}`;
}

/** The streaming API video id in a source, or null for a plain file. */
export function streamVideoIdOf(src: string): string | null {
  if (!src.startsWith(STREAM_PREFIX)) return null;
  const videoId = src.slice(STREAM_PREFIX.length);
  return videoId.length > 0 ? videoId : null;
}

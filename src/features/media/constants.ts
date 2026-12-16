/** Where the website serves signed HLS playlists: `/api/play/<videoId>/master.m3u8?t=<token>`. */
export const PLAYBACK_PATH = "/api/play";

/** Video ids are random UUIDs. */
export const VIDEO_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

/** The unsigned playback address stored in the catalogue for an uploaded video. */
export function playbackPathFor(videoId: string): string {
  return `${PLAYBACK_PATH}/${videoId}/master.m3u8`;
}

/** The video id in a stored playback address, or null for any other URL (e.g. a plain file). */
export function videoIdFromPlaybackPath(url: string): string | null {
  const match = /^\/api\/play\/([^/]+)\/master\.m3u8$/.exec(url);
  const videoId = match?.[1];
  return videoId && VIDEO_ID_PATTERN.test(videoId) ? videoId : null;
}

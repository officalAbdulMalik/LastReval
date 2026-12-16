import "server-only";

import { readHlsText, signHlsFile } from "@/features/media/services/media-storage.service";
import type { PlaybackClaims } from "@/features/media/services/playback-token.service";

// The encoder writes master.m3u8, which lists one playlist per quality (v0/index.m3u8 …), each
// listing its segments (seg_00000.ts …). Playlists are served by the website with the playback
// token attached; segments are fetched straight from Cloud Storage through signed links.

const MASTER_PLAYLIST = "master.m3u8";
const VARIANT_PLAYLIST = /^v\d{1,2}\/index\.m3u8$/;
const SEGMENT_FILE = /^seg_\d{5}\.ts$/;
const SEGMENT_DURATION = /^#EXTINF:([\d.]+)/;
const END_LIST = "#EXT-X-ENDLIST";

/** True for the playlist paths the encoder writes. */
export function isPlaylistPath(path: string): boolean {
  return path === MASTER_PLAYLIST || VARIANT_PLAYLIST.test(path);
}

const isUri = (line: string) => line.length > 0 && !line.startsWith("#");

function withToken(master: string, token: string): string {
  return master
    .split("\n")
    .map((line) => (isUri(line) && VARIANT_PLAYLIST.test(line) ? `${line}?t=${token}` : line))
    .join("\n");
}

/**
 * Signs every segment, and for a preview stops the playlist after the segment that reaches the
 * allowed number of seconds, so the rest of the video can't be requested at all.
 */
async function signedVariant(
  variant: string,
  folder: string,
  claims: PlaybackClaims,
): Promise<string> {
  const output: string[] = [];
  let elapsed = 0;
  let pendingDuration = 0;

  for (const line of variant.split("\n")) {
    if (line === END_LIST) continue;
    const duration = SEGMENT_DURATION.exec(line);
    if (duration?.[1]) pendingDuration = Number.parseFloat(duration[1]);
    if (!isUri(line)) {
      output.push(line);
      continue;
    }
    if (!SEGMENT_FILE.test(line)) throw new Error(`Unexpected entry in playlist: ${line}`);
    output.push(await signHlsFile(claims.videoId, `${folder}/${line}`, claims.expiresAt));
    elapsed += pendingDuration;
    if (claims.limitSeconds !== null && elapsed >= claims.limitSeconds) break;
  }

  // Drop a trailing #EXTINF whose segment was cut off, then mark the list as complete.
  while (output.at(-1)?.startsWith("#EXTINF") || output.at(-1) === "") output.pop();
  return `${output.join("\n")}\n${END_LIST}\n`;
}

/** The playlist at `path` ready to serve, or null if the encoder didn't write it. */
export async function buildPlaylist(input: {
  path: string;
  token: string;
  claims: PlaybackClaims;
}): Promise<string | null> {
  const { path, token, claims } = input;
  const text = await readHlsText(claims.videoId, path);
  if (text === null) return null;
  if (path === MASTER_PLAYLIST) return withToken(text, encodeURIComponent(token));

  const folder = path.slice(0, path.indexOf("/"));
  return signedVariant(text, folder, claims);
}

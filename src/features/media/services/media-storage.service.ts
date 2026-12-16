import "server-only";

import { MediaError } from "@/features/media/services/media-error";
import { getBucket, type StorageBucket } from "@/lib/google-cloud";
import { firebaseServiceAccount, mediaSettings } from "@/lib/server-env";

// Private media bucket:  sources/<videoId>/source        the uploaded file
//                        hls/<videoId>/master.m3u8       written by the encoder job
//                        hls/<videoId>/v<n>/index.m3u8, seg_<n>.ts
// Public bucket:         backdrops/…, thumbnails/<videoId>.jpg

/** Uploaded images never change under the same name, so browsers and CDNs may keep them. */
const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
const NOT_FOUND = 404;

const sourcePath = (videoId: string) => `sources/${videoId}/source`;
const hlsPath = (videoId: string, path: string) => `hls/${videoId}/${path}`;

/** True when the server has the settings and credentials to store and encode media. */
export const mediaStorageConfigured = Boolean(mediaSettings && firebaseServiceAccount);

function buckets(): { media: StorageBucket; publicMedia: StorageBucket; publicName: string } {
  const media = mediaSettings ? getBucket(mediaSettings.mediaBucket) : null;
  const publicMedia = mediaSettings ? getBucket(mediaSettings.publicBucket) : null;
  if (!mediaSettings || !media || !publicMedia) {
    throw new MediaError("Video storage isn’t set up on the server.");
  }
  return { media, publicMedia, publicName: mediaSettings.publicBucket };
}

function isNotFound(error: unknown): boolean {
  return typeof error === "object" && error !== null && "code" in error && error.code === NOT_FOUND;
}

/**
 * Opens a resumable upload of a video's source file and returns its session URL. The browser
 * sends the file there directly, in chunks; `origin` lets the browser read the replies (CORS).
 */
export async function createSourceUploadSession(input: {
  videoId: string;
  contentType: string;
  origin: string | null;
}): Promise<string> {
  const [sessionUrl] = await buckets()
    .media.file(sourcePath(input.videoId))
    .createResumableUpload({
      metadata: { contentType: input.contentType },
      ...(input.origin ? { origin: input.origin } : {}),
    });
  return sessionUrl;
}

export async function sourceExists(videoId: string): Promise<boolean> {
  const [exists] = await buckets().media.file(sourcePath(videoId)).exists();
  return exists;
}

/** A playlist the encoder wrote, or null if it doesn't exist. */
export async function readHlsText(videoId: string, path: string): Promise<string | null> {
  try {
    const [contents] = await buckets().media.file(hlsPath(videoId, path)).download();
    return contents.toString("utf8");
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

/** A read link for one HLS file that stops working at `expiresAt`. */
export async function signHlsFile(videoId: string, path: string, expiresAt: Date): Promise<string> {
  const [url] = await buckets()
    .media.file(hlsPath(videoId, path))
    .getSignedUrl({ version: "v4", action: "read", expires: expiresAt });
  return url;
}

/** Stores a public image and returns its address. */
export async function savePublicImage(path: string, file: File): Promise<string> {
  const { publicMedia, publicName } = buckets();
  await publicMedia.file(path).save(Buffer.from(await file.arrayBuffer()), {
    resumable: false,
    contentType: file.type,
    metadata: { cacheControl: IMMUTABLE_CACHE },
  });
  return `https://storage.googleapis.com/${publicName}/${path}`;
}

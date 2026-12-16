import { mkdir, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { applicationDefault, initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

import { encode, encodeArgs, extractThumbnail, probe, renditionsFor } from "./ffmpeg.ts";
import { startSegmentSync } from "./segment-sync.ts";

// Encodes one uploaded video. The website starts this Cloud Run job with VIDEO_ID set, after
// the admin's upload of `sources/<VIDEO_ID>/source` finishes. Progress and the result go to
// `videos/<VIDEO_ID>` in Firestore, which the admin page follows.

const VIDEO_ID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const PROGRESS_EVERY_MS = 5000;
const HLS_CONTENT_TYPE = "application/vnd.apple.mpegurl";
const SEGMENT_CONTENT_TYPE = "video/mp2t";
/** Encoded files never change; only signed links (from the website) can read them. */
const PRIVATE_IMMUTABLE = "private, max-age=31536000, immutable";
const PUBLIC_IMMUTABLE = "public, max-age=31536000, immutable";
/** What the admin sees when encoding fails; details stay in the job's logs. */
const FAILURE_MESSAGE =
  "This file couldn’t be encoded. Check it plays on your computer, then try again.";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

const videoId = requireEnv("VIDEO_ID");
if (!VIDEO_ID_PATTERN.test(videoId)) throw new Error("VIDEO_ID is not a video id");
const mediaBucketName = requireEnv("MEDIA_BUCKET");
const publicBucketName = requireEnv("PUBLIC_MEDIA_BUCKET");

const credential = applicationDefault();
const app = initializeApp({ credential });
const record = getFirestore(app).collection("videos").doc(videoId);
const mediaBucket = getStorage(app).bucket(mediaBucketName);
const publicBucket = getStorage(app).bucket(publicBucketName);

async function reportProgress(progress: number): Promise<void> {
  await record.update({ progress, updatedAt: FieldValue.serverTimestamp() });
}

async function run(): Promise<void> {
  const workDir = join(tmpdir(), `encode-${videoId}`);
  const hlsDir = join(workDir, "hls");

  // ffmpeg streams the source straight from Cloud Storage instead of copying it to disk first.
  const { access_token: accessToken } = await credential.getAccessToken();
  const source = {
    url: `https://storage.googleapis.com/storage/v1/b/${mediaBucketName}/o/${encodeURIComponent(`sources/${videoId}/source`)}?alt=media`,
    headers: `Authorization: Bearer ${accessToken}\r\n`,
  };

  const info = await probe(source);
  const rungs = renditionsFor(info);
  console.log(`Encoding ${videoId}: ${info.width}x${info.height}, ${info.durationSeconds}s`);

  await rm(workDir, { recursive: true, force: true });
  await Promise.all(rungs.map((_, index) => mkdir(join(hlsDir, `v${index}`), { recursive: true })));

  const uploadHls = (localPath: string, relativePath: string, contentType: string) =>
    mediaBucket
      .upload(localPath, {
        destination: `hls/${videoId}/${relativePath}`,
        resumable: false,
        contentType,
        metadata: { cacheControl: PRIVATE_IMMUTABLE },
      })
      .then(() => undefined);

  const segments = startSegmentSync(hlsDir, (localPath, relativePath) =>
    uploadHls(localPath, relativePath, SEGMENT_CONTENT_TYPE),
  );

  let lastReport = 0;
  await encode(encodeArgs(source, info, rungs, hlsDir), (seconds) => {
    const now = Date.now();
    if (now - lastReport < PROGRESS_EVERY_MS) return;
    lastReport = now;
    reportProgress(Math.min(0.99, seconds / info.durationSeconds)).catch((error: unknown) =>
      console.warn("Progress update failed", error),
    );
  });
  await segments.finish();

  // Playlists go last, so a playlist never lists a segment that isn't uploaded yet.
  for (const [index] of rungs.entries()) {
    await uploadHls(
      join(hlsDir, `v${index}`, "index.m3u8"),
      `v${index}/index.m3u8`,
      HLS_CONTENT_TYPE,
    );
  }
  await uploadHls(join(hlsDir, "master.m3u8"), "master.m3u8", HLS_CONTENT_TYPE);

  const thumbnailPath = join(workDir, "thumbnail.jpg");
  await extractThumbnail(source, info, thumbnailPath);
  const thumbnailObject = `thumbnails/${videoId}.jpg`;
  await publicBucket.upload(thumbnailPath, {
    destination: thumbnailObject,
    resumable: false,
    contentType: "image/jpeg",
    metadata: { cacheControl: PUBLIC_IMMUTABLE },
  });

  await record.update({
    status: "ready",
    progress: 1,
    durationSeconds: Math.round(info.durationSeconds),
    thumbnailUrl: `https://storage.googleapis.com/${publicBucketName}/${thumbnailObject}`,
    error: null,
    updatedAt: FieldValue.serverTimestamp(),
  });
  await rm(workDir, { recursive: true, force: true });
  console.log(`Encoded ${videoId}: ${rungs.length} qualities`);
}

try {
  await run();
} catch (error) {
  console.error(`Encoding ${videoId} failed`, error);
  await record
    .update({ status: "failed", error: FAILURE_MESSAGE, updatedAt: FieldValue.serverTimestamp() })
    .catch((updateError: unknown) => console.error("Couldn't record the failure", updateError));
  process.exitCode = 1;
}

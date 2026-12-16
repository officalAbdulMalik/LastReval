/**
 * One-time move off Bunny: copies every film, episode and Short still on Bunny Stream, and every
 * backdrop still on the Bunny CDN, into Cloud Storage, encodes the videos with the encoder job,
 * and points the catalogue at the new copies. See docs/VIDEO_PIPELINE.md → "Moving off Bunny".
 *
 *   node --env-file=.env.local scripts/migrate-from-bunny.mts --dry-run
 *   node --env-file=.env.local scripts/migrate-from-bunny.mts [--referer https://your-site]
 *
 * Safe to run again: each new video records the Bunny video it came from, so a second run picks
 * up videos still encoding instead of copying them twice, and a catalogue entry is only changed
 * while it still points at the same Bunny file.
 */
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
import { parseArgs } from "node:util";

import { cert, initializeApp } from "firebase-admin/app";
import {
  FieldValue,
  getFirestore,
  type DocumentReference,
  type Firestore,
} from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";
import { z } from "zod";

const VIDEOS = "videos";
const BUNNY_CDN_SUFFIX = ".b-cdn.net";
const CLOUD_RUN_API = "https://run.googleapis.com/v2";
const IMMUTABLE_CACHE = "public, max-age=31536000, immutable";
const POLL_INTERVAL_MS = 15_000;
/** Matches the encoder job's --task-timeout. */
const MAX_WAIT_MS = 6 * 60 * 60 * 1000;

// ── Settings ────────────────────────────────────────────────────────────────────────────────

const { values: args } = parseArgs({
  options: { "dry-run": { type: "boolean", default: false }, referer: { type: "string" } },
});
const dryRun = args["dry-run"] === true;
/** Bunny pull zones often only answer requests that come from the site. */
const referer = args.referer;

const serviceAccountSchema = z.object({
  project_id: z.string().min(1),
  client_email: z.email(),
  private_key: z.string().min(1),
});

const bucketSettingsSchema = z.object({
  MEDIA_BUCKET: z.string().min(3),
  PUBLIC_MEDIA_BUCKET: z.string().min(3),
  ENCODER_REGION: z.string().min(1),
  ENCODER_JOB: z.string().min(1),
});

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function say(message: string): void {
  process.stdout.write(`${message}\n`);
}

function readServiceAccount() {
  const encoded = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!encoded) fail("FIREBASE_SERVICE_ACCOUNT_KEY isn’t set (see docs/VIDEO_PIPELINE.md).");
  try {
    const json: unknown = JSON.parse(Buffer.from(encoded, "base64").toString("utf8"));
    return serviceAccountSchema.parse(json);
  } catch {
    return fail("FIREBASE_SERVICE_ACCOUNT_KEY isn’t a base64 service account JSON key.");
  }
}

const account = readServiceAccount();
const app = initializeApp({
  projectId: account.project_id,
  credential: cert({
    projectId: account.project_id,
    clientEmail: account.client_email,
    privateKey: account.private_key,
  }),
});
const db: Firestore = getFirestore(app);

// ── What is still on Bunny ──────────────────────────────────────────────────────────────────

const bunnyVideoSchema = z.object({
  provider: z.literal("bunny"),
  url: z.url(),
  bunnyVideoId: z.string().min(1),
  credit: z.string().nullish(),
});

type VideoKind = "film" | "episode" | "short";

type VideoTarget = {
  ref: DocumentReference;
  label: string;
  kind: VideoKind;
  credit: string | null;
};

type BunnyVideo = { guid: string; playlistUrl: string; title: string; targets: VideoTarget[] };

type BackdropTarget = { ref: DocumentReference; showId: string; label: string; url: string };

function isBunnyCdnUrl(value: unknown): value is string {
  if (typeof value !== "string") return false;
  try {
    return new URL(value).hostname.endsWith(BUNNY_CDN_SUFFIX);
  } catch {
    return false;
  }
}

async function findBunnyContent() {
  const videos = new Map<string, BunnyVideo>();
  const backdrops: BackdropTarget[] = [];

  const addVideo = (value: unknown, target: VideoTarget, title: string) => {
    const parsed = bunnyVideoSchema.safeParse(value);
    if (!parsed.success) return;
    const { bunnyVideoId: guid, url, credit } = parsed.data;
    const entry = videos.get(guid) ?? { guid, playlistUrl: url, title, targets: [] };
    entry.targets.push({ ...target, credit: credit ?? null });
    videos.set(guid, entry);
  };

  const shows = await db.collection("shows").get();
  for (const show of shows.docs) {
    const data = show.data();
    const showTitle = typeof data.title === "string" ? data.title : show.id;
    addVideo(
      data.video,
      { ref: show.ref, label: showTitle, kind: "film", credit: null },
      showTitle,
    );
    if (isBunnyCdnUrl(data.backdropUrl)) {
      backdrops.push({ ref: show.ref, showId: show.id, label: showTitle, url: data.backdropUrl });
    }

    const episodes = await show.ref.collection("episodes").get();
    for (const episode of episodes.docs) {
      const episodeData = episode.data();
      const title = `${showTitle} · E${episode.id} ${String(episodeData.title ?? "")}`.trim();
      addVideo(
        episodeData.video,
        { ref: episode.ref, label: title, kind: "episode", credit: null },
        title,
      );
    }
  }

  const shorts = await db.collection("shorts").get();
  for (const short of shorts.docs) {
    const data = short.data();
    const title = `Short · ${String(data.caption ?? short.id)}`;
    addVideo(data.video, { ref: short.ref, label: title, kind: "short", credit: null }, title);
  }

  return { videos: [...videos.values()], backdrops };
}

// ── Talking to Bunny ────────────────────────────────────────────────────────────────────────

const bunnyHeaders = (): HeadersInit => (referer ? { Referer: referer } : {});

async function checkReachable(url: string): Promise<string> {
  try {
    const response = await fetch(url, { headers: bunnyHeaders() });
    await response.body?.cancel();
    return response.ok ? "reachable" : `NOT reachable (HTTP ${response.status})`;
  } catch {
    return "NOT reachable (network error)";
  }
}

function run(command: string, commandArgs: string[]): Promise<void> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, commandArgs, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.on("data", (chunk: Buffer) => {
      stderr = (stderr + chunk.toString()).slice(-2000);
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`${command} exited with ${code}: ${stderr.trim()}`));
    });
  });
}

/**
 * Copies the best quality Bunny encoded into one MP4, without re-encoding. The encoder job then
 * makes our own quality ladder from it.
 */
async function downloadBunnyVideo(playlistUrl: string, outputPath: string): Promise<void> {
  await run("ffmpeg", [
    "-hide_banner",
    "-loglevel",
    "error",
    "-y",
    ...(referer ? ["-referer", referer] : []),
    "-i",
    playlistUrl,
    "-c",
    "copy",
    "-bsf:a",
    "aac_adtstoasc",
    "-movflags",
    "+faststart",
    outputPath,
  ]);
}

// ── Our side ────────────────────────────────────────────────────────────────────────────────

const videoRecordSchema = z.object({
  status: z.enum(["uploading", "processing", "ready", "failed"]),
  durationSeconds: z.number().nullable(),
  thumbnailUrl: z.string().nullable(),
});

type VideoRecord = z.infer<typeof videoRecordSchema>;

async function readRecord(videoId: string): Promise<VideoRecord | null> {
  const snapshot = await db.collection(VIDEOS).doc(videoId).get();
  const parsed = videoRecordSchema.safeParse(snapshot.data());
  return parsed.success ? parsed.data : null;
}

/** A copy made by an earlier run that is ready or still encoding, if any. */
async function findEarlierCopy(guid: string): Promise<string | null> {
  const snapshot = await db.collection(VIDEOS).where("migratedFrom", "==", guid).get();
  const usable = snapshot.docs.find((doc) => {
    const status: unknown = doc.get("status");
    return status === "processing" || status === "ready";
  });
  return usable?.id ?? null;
}

function accessFor(video: BunnyVideo): "free" | "pass" {
  return video.targets.every((target) => target.kind === "short") ? "free" : "pass";
}

async function startEncoding(settings: z.infer<typeof bucketSettingsSchema>, videoId: string) {
  const credential = app.options.credential;
  if (!credential) throw new Error("No Google credentials.");
  const { access_token: token } = await credential.getAccessToken();
  const url = `${CLOUD_RUN_API}/projects/${account.project_id}/locations/${settings.ENCODER_REGION}/jobs/${settings.ENCODER_JOB}:run`;
  const response = await fetch(url, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      overrides: { containerOverrides: [{ env: [{ name: "VIDEO_ID", value: videoId }] }] },
    }),
  });
  if (!response.ok) {
    throw new Error(
      `Starting the encoder failed (HTTP ${response.status}): ${await response.text()}`,
    );
  }
}

/** Downloads one Bunny video, stores it as a new source and starts encoding it. */
async function copyVideo(
  settings: z.infer<typeof bucketSettingsSchema>,
  video: BunnyVideo,
  workDir: string,
): Promise<string> {
  const videoId = randomUUID();
  const localPath = join(workDir, `${videoId}.mp4`);
  try {
    say(`  downloading from Bunny…`);
    await downloadBunnyVideo(video.playlistUrl, localPath);
    say(`  uploading to gs://${settings.MEDIA_BUCKET}…`);
    await getStorage(app)
      .bucket(settings.MEDIA_BUCKET)
      .upload(localPath, {
        destination: `sources/${videoId}/source`,
        resumable: true,
        contentType: "video/mp4",
      });
  } finally {
    await rm(localPath, { force: true });
  }

  const record = db.collection(VIDEOS).doc(videoId);
  await record.create({
    title: video.title,
    status: "processing",
    access: accessFor(video),
    progress: 0,
    durationSeconds: null,
    thumbnailUrl: null,
    error: null,
    migratedFrom: video.guid,
    createdAt: FieldValue.serverTimestamp(),
    updatedAt: FieldValue.serverTimestamp(),
  });
  try {
    await startEncoding(settings, videoId);
  } catch (error) {
    await record.update({
      status: "failed",
      error: "Couldn’t start encoding.",
      updatedAt: FieldValue.serverTimestamp(),
    });
    throw error;
  }
  say(`  encoding started (videos/${videoId})`);
  return videoId;
}

/** Points every catalogue entry that still plays this Bunny video at the new copy. */
async function switchCatalogue(video: BunnyVideo, videoId: string, record: VideoRecord) {
  for (const target of video.targets) {
    const switched = await db.runTransaction(async (transaction) => {
      const snapshot = await transaction.get(target.ref);
      const current = bunnyVideoSchema.safeParse(snapshot.get("video"));
      if (!current.success || current.data.bunnyVideoId !== video.guid) return false;
      transaction.update(target.ref, {
        video: {
          provider: "gcs",
          status: "ready",
          url: `/api/play/${videoId}/master.m3u8`,
          thumbnailUrl: record.thumbnailUrl,
          videoId,
          credit: target.credit,
        },
        ...(target.kind === "episode" && record.durationSeconds !== null
          ? { durationSeconds: record.durationSeconds }
          : {}),
      });
      return true;
    });
    say(`  ${switched ? "switched" : "left alone (changed since)"}: ${target.label}`);
  }
}

async function copyBackdrop(publicBucket: string, backdrop: BackdropTarget): Promise<void> {
  const response = await fetch(backdrop.url, { headers: bunnyHeaders() });
  const contentType = response.headers.get("content-type") ?? "";
  if (!response.ok || !contentType.startsWith("image/")) {
    throw new Error(`Bunny answered HTTP ${response.status} (${contentType || "no type"})`);
  }
  const fileName = new URL(backdrop.url).pathname.split("/").pop() ?? "backdrop";
  const path = `backdrops/${backdrop.showId}-${fileName.replace(/[^\w.-]/g, "_")}`;
  await getStorage(app)
    .bucket(publicBucket)
    .file(path)
    .save(Buffer.from(await response.arrayBuffer()), {
      resumable: false,
      contentType,
      metadata: { cacheControl: IMMUTABLE_CACHE },
    });
  const newUrl = `https://storage.googleapis.com/${publicBucket}/${path}`;

  const switched = await db.runTransaction(async (transaction) => {
    const snapshot = await transaction.get(backdrop.ref);
    if (snapshot.get("backdropUrl") !== backdrop.url) return false;
    transaction.update(backdrop.ref, { backdropUrl: newUrl });
    return true;
  });
  say(`  ${switched ? "switched" : "left alone (changed since)"}: ${backdrop.label}`);
}

// ── Run ─────────────────────────────────────────────────────────────────────────────────────

async function waitForEncodes(pending: Map<string, BunnyVideo>): Promise<string[]> {
  const failures: string[] = [];
  const deadline = Date.now() + MAX_WAIT_MS;
  while (pending.size > 0 && Date.now() < deadline) {
    for (const [videoId, video] of pending) {
      const record = await readRecord(videoId);
      if (record?.status === "ready") {
        say(`Ready: ${video.title}`);
        await switchCatalogue(video, videoId, record);
        pending.delete(videoId);
      } else if (record?.status === "failed" || record === null) {
        failures.push(`${video.title}: encoding failed (videos/${videoId})`);
        pending.delete(videoId);
      }
    }
    if (pending.size > 0) {
      say(`Waiting for ${pending.size} video(s) to encode…`);
      await sleep(POLL_INTERVAL_MS);
    }
  }
  for (const video of pending.values())
    failures.push(`${video.title}: still encoding; run again later`);
  return failures;
}

async function main() {
  const emulator = process.env.FIRESTORE_EMULATOR_HOST;
  say(`Firestore: ${emulator ? `emulator at ${emulator}` : `project ${account.project_id}`}`);

  const { videos, backdrops } = await findBunnyContent();
  say(`\nStill on Bunny: ${videos.length} video(s), ${backdrops.length} backdrop(s).`);
  for (const video of videos) {
    const used = video.targets.map((target) => `${target.kind} "${target.label}"`).join(", ");
    say(`- video ${video.guid} (${accessFor(video)}) → ${used}`);
    if (dryRun) say(`  ${await checkReachable(video.playlistUrl)}`);
  }
  for (const backdrop of backdrops) {
    say(`- backdrop of "${backdrop.label}"`);
    if (dryRun) say(`  ${await checkReachable(backdrop.url)}`);
  }
  if (dryRun || (videos.length === 0 && backdrops.length === 0)) {
    say(dryRun ? "\nDry run: nothing was changed." : "\nNothing to move.");
    return;
  }

  const parsedSettings = bucketSettingsSchema.safeParse(process.env);
  if (!parsedSettings.success) {
    fail("MEDIA_BUCKET, PUBLIC_MEDIA_BUCKET, ENCODER_REGION and ENCODER_JOB must be set.");
  }
  const settings = parsedSettings.data;
  const failures: string[] = [];

  for (const backdrop of backdrops) {
    say(`\nBackdrop of "${backdrop.label}"`);
    try {
      await copyBackdrop(settings.PUBLIC_MEDIA_BUCKET, backdrop);
    } catch (error) {
      failures.push(`Backdrop of ${backdrop.label}: ${String(error)}`);
    }
  }

  const pending = new Map<string, BunnyVideo>();
  const workDir = await mkdtemp(join(tmpdir(), "lastreveal-migrate-"));
  try {
    for (const video of videos) {
      say(`\nVideo: ${video.title}`);
      try {
        const earlier = await findEarlierCopy(video.guid);
        if (earlier) say(`  already copied (videos/${earlier})`);
        pending.set(earlier ?? (await copyVideo(settings, video, workDir)), video);
      } catch (error) {
        failures.push(`${video.title}: ${String(error)}`);
      }
    }
  } finally {
    await rm(workDir, { recursive: true, force: true });
  }

  say("");
  failures.push(...(await waitForEncodes(pending)));

  if (failures.length > 0) {
    say(`\nNot moved (${failures.length}):`);
    for (const failure of failures) say(`- ${failure}`);
    process.exitCode = 1;
    return;
  }
  say("\nEverything is off Bunny.");
}

await main();

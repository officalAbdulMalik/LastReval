import { spawn } from "node:child_process";

/** Where ffmpeg reads the uploaded file from, and any HTTP headers it must send. */
export type Source = { url: string; headers?: string };

export type SourceInfo = {
  /** Display size, after any rotation stored by phones. */
  width: number;
  height: number;
  durationSeconds: number;
  hasAudio: boolean;
};

type Rung = { shortSide: number; videoKbps: number };

/** Qualities offered to players. Each is used only if the source is at least that sharp. */
const LADDER: readonly Rung[] = [
  { shortSide: 360, videoKbps: 800 },
  { shortSide: 540, videoKbps: 1500 },
  { shortSide: 720, videoKbps: 2800 },
  { shortSide: 1080, videoKbps: 5000 },
];
const SEGMENT_SECONDS = 6;
const AUDIO_KBPS = 128;
/** Peak bitrate allowed above the average, and the decoder buffer, as multiples of the average. */
const MAXRATE_FACTOR = 1.07;
const BUFSIZE_FACTOR = 2;
const THUMBNAIL_SECONDS = 3;
const THUMBNAIL_WIDTH = 1280;
const STDERR_LIMIT = 4000;
const US_PER_SECOND = 1_000_000;

function run(
  command: string,
  args: string[],
  onStdoutLine?: (line: string) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";
    let pending = "";
    child.stdout.on("data", (chunk: Buffer) => {
      const text = chunk.toString();
      stdout += onStdoutLine ? "" : text;
      if (!onStdoutLine) return;
      pending += text;
      const lines = pending.split("\n");
      pending = lines.pop() ?? "";
      lines.forEach(onStdoutLine);
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderr = (stderr + chunk.toString()).slice(-STDERR_LIMIT);
    });
    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) resolve(stdout);
      else reject(new Error(`${command} exited with ${code}: ${stderr.trim()}`));
    });
  });
}

const inputArgs = (source: Source) => [
  ...(source.headers ? ["-headers", source.headers] : []),
  "-i",
  source.url,
];

type ProbeStream = {
  codec_type?: string;
  width?: number;
  height?: number;
  tags?: { rotate?: string };
  side_data_list?: { rotation?: number }[];
};
type ProbeOutput = { streams?: ProbeStream[]; format?: { duration?: string } };

export async function probe(source: Source): Promise<SourceInfo> {
  const json = await run("ffprobe", [
    "-v",
    "error",
    "-print_format",
    "json",
    "-show_streams",
    "-show_format",
    ...inputArgs(source),
  ]);
  const output = JSON.parse(json) as ProbeOutput;
  const video = output.streams?.find((stream) => stream.codec_type === "video");
  const durationSeconds = Number(output.format?.duration);
  if (!video?.width || !video.height || !Number.isFinite(durationSeconds) || durationSeconds <= 0) {
    throw new Error("The file has no readable video track.");
  }

  const rotation = Number(
    video.side_data_list?.find((data) => data.rotation !== undefined)?.rotation ??
      video.tags?.rotate ??
      0,
  );
  const sideways = Math.abs(rotation) % 180 === 90;
  return {
    width: sideways ? video.height : video.width,
    height: sideways ? video.width : video.height,
    durationSeconds,
    hasAudio: output.streams?.some((stream) => stream.codec_type === "audio") ?? false,
  };
}

/** The qualities to encode, sharpest last. A small source gets one quality at its own size. */
export function renditionsFor(info: SourceInfo): Rung[] {
  const shortSide = Math.min(info.width, info.height);
  const rungs = LADDER.filter((rung) => rung.shortSide <= shortSide);
  if (rungs.length > 0) return rungs;
  const even = shortSide - (shortSide % 2);
  return [{ shortSide: even, videoKbps: LADDER[0].videoKbps }];
}

/** Scales the short side, so portrait clips (Shorts) keep their shape. */
function scaleFilter(info: SourceInfo, shortSide: number): string {
  return info.width >= info.height ? `scale=-2:${shortSide}` : `scale=${shortSide}:-2`;
}

/**
 * One ffmpeg run that decodes the source once and writes every quality as HLS:
 * `master.m3u8`, `v<n>/index.m3u8` and `v<n>/seg_<n>.ts` under `outDir`. Keyframes fall on the
 * same timestamps in every quality, so players can switch between them cleanly.
 */
export function encodeArgs(
  source: Source,
  info: SourceInfo,
  rungs: Rung[],
  outDir: string,
): string[] {
  const labels = rungs.map((_, index) => `v${index}`);
  const split = `[0:v]split=${rungs.length}${labels.map((label) => `[s${label}]`).join("")}`;
  const scales = rungs.map(
    (rung, index) =>
      `[sv${index}]${scaleFilter(info, rung.shortSide)},format=yuv420p,setsar=1[v${index}]`,
  );

  const perRendition = rungs.flatMap((rung, index) => [
    "-map",
    `[v${index}]`,
    ...(info.hasAudio ? ["-map", "0:a:0"] : []),
    `-b:v:${index}`,
    `${rung.videoKbps}k`,
    `-maxrate:v:${index}`,
    `${Math.round(rung.videoKbps * MAXRATE_FACTOR)}k`,
    `-bufsize:v:${index}`,
    `${rung.videoKbps * BUFSIZE_FACTOR}k`,
  ]);
  const streamMap = rungs
    .map((_, index) => (info.hasAudio ? `v:${index},a:${index}` : `v:${index}`))
    .join(" ");

  return [
    "-y",
    "-hide_banner",
    "-loglevel",
    "error",
    "-nostats",
    "-progress",
    "pipe:1",
    ...inputArgs(source),
    "-filter_complex",
    [split, ...scales].join(";"),
    ...perRendition,
    "-c:v",
    "libx264",
    "-preset",
    "veryfast",
    "-profile:v",
    "high",
    "-force_key_frames",
    `expr:gte(t,n_forced*${SEGMENT_SECONDS})`,
    "-sc_threshold",
    "0",
    ...(info.hasAudio ? ["-c:a", "aac", "-b:a", `${AUDIO_KBPS}k`, "-ac", "2"] : []),
    "-f",
    "hls",
    "-hls_time",
    String(SEGMENT_SECONDS),
    "-hls_playlist_type",
    "vod",
    // Segments are written under a temporary name and renamed when complete, so the uploader
    // never sends a half-written file.
    "-hls_flags",
    "independent_segments+temp_file",
    "-hls_segment_filename",
    `${outDir}/v%v/seg_%05d.ts`,
    "-master_pl_name",
    "master.m3u8",
    "-var_stream_map",
    streamMap,
    `${outDir}/v%v/index.m3u8`,
  ];
}

/** Runs the encode, reporting how many seconds of the source are done. */
export async function encode(args: string[], onSeconds: (seconds: number) => void): Promise<void> {
  await run("ffmpeg", args, (line) => {
    const match = /^out_time_us=(\d+)/.exec(line);
    if (match?.[1]) onSeconds(Number(match[1]) / US_PER_SECOND);
  });
}

/** Saves one frame from near the start as a JPEG poster. */
export async function extractThumbnail(
  source: Source,
  info: SourceInfo,
  outPath: string,
): Promise<void> {
  const at = Math.min(THUMBNAIL_SECONDS, info.durationSeconds / 2);
  await run("ffmpeg", [
    "-y",
    "-hide_banner",
    "-loglevel",
    "error",
    "-ss",
    String(at),
    ...inputArgs(source),
    "-frames:v",
    "1",
    "-vf",
    info.width >= info.height
      ? `scale='min(${THUMBNAIL_WIDTH},iw)':-2`
      : `scale=-2:'min(${THUMBNAIL_WIDTH},ih)'`,
    "-q:v",
    "3",
    outPath,
  ]);
}

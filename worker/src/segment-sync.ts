import { readdir, rm } from "node:fs/promises";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const SWEEP_INTERVAL_MS = 3000;
const PARALLEL_UPLOADS = 4;
const SEGMENT_EXTENSION = ".ts";

/** Uploads one finished file; `relativePath` is e.g. `v0/seg_00012.ts`. */
export type UploadFile = (localPath: string, relativePath: string) => Promise<void>;

/**
 * While ffmpeg runs, uploads each finished segment and deletes the local copy. Cloud Run's disk
 * is memory, so this keeps only a few seconds of video on it however long the source is.
 */
export function startSegmentSync(dir: string, upload: UploadFile) {
  let stopped = false;
  let failure: unknown = null;

  const sweep = async () => {
    const entries = await readdir(dir, { recursive: true });
    const finished = entries.filter((entry) => entry.endsWith(SEGMENT_EXTENSION));
    for (let start = 0; start < finished.length; start += PARALLEL_UPLOADS) {
      await Promise.all(
        finished.slice(start, start + PARALLEL_UPLOADS).map(async (relativePath) => {
          const localPath = join(dir, relativePath);
          await upload(localPath, relativePath);
          await rm(localPath);
        }),
      );
    }
  };

  const loop = (async () => {
    while (!stopped) {
      try {
        await sweep();
      } catch (error) {
        // Remember the first failure and stop; `finish` reports it once ffmpeg is done.
        failure = error;
        return;
      }
      await sleep(SWEEP_INTERVAL_MS);
    }
  })();

  return {
    /** Stops watching and uploads whatever is left. */
    async finish(): Promise<void> {
      stopped = true;
      await loop;
      if (failure) throw failure;
      await sweep();
    },
  };
}

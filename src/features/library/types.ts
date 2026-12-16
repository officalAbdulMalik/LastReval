export type ProgressEntry = {
  /** The streaming API video being watched. */
  videoId: string;
  positionSeconds: number;
  durationSeconds: number;
  /** 0–100, as the streaming API reports it. */
  percentage: number;
};

export type LoadState = "loading" | "ready" | "signed-out" | "error";

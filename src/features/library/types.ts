export type ProgressEntry = {
  showId: string;
  /** 0 for films. */
  episode: number;
  positionSeconds: number;
  durationSeconds: number;
  updatedAt: Date;
};

export type LoadState = "loading" | "ready" | "signed-out" | "error";

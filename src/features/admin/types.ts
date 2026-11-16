/** Everything the browser needs to upload one file straight to Bunny Stream. */
export type VideoUploadTicket = {
  videoId: string;
  /** SHA-256 of library id + API key + expiry + video id. Valid for this video only. */
  signature: string;
  /** Unix seconds after which Bunny rejects the signature. */
  expires: number;
};

export type EncodingState =
  | { state: "processing"; progress: number }
  | { state: "ready"; durationSeconds: number }
  | { state: "failed" };

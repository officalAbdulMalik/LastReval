/** Where the browser sends one video file, straight to Cloud Storage. */
export type VideoUploadTicket = {
  videoId: string;
  /** Resumable upload session. Works for this one file only. */
  uploadUrl: string;
};

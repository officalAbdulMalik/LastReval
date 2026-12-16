# LastReveal encoder

A Cloud Run job that encodes one uploaded video to adaptive HLS with ffmpeg. The website starts
one run per upload with `VIDEO_ID` set; the job writes the HLS files to the media bucket, a
thumbnail to the public bucket, and its progress and result to `videos/<VIDEO_ID>` in Firestore.

| Variable              | Set by                             |
| --------------------- | ---------------------------------- |
| `VIDEO_ID`            | the website, for each run          |
| `MEDIA_BUCKET`        | the job (`gcloud run jobs deploy`) |
| `PUBLIC_MEDIA_BUCKET` | the job                            |

Setup and deployment: [`docs/VIDEO_PIPELINE.md`](../docs/VIDEO_PIPELINE.md).

Runs on Node 22.18+ (TypeScript runs directly, no build step) with `ffmpeg` and `ffprobe` on the
path.

```bash
npm install
npm run typecheck
```

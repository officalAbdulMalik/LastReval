# Streaming integration

Videos are uploaded, encoded, stored and served by the **LastReveal streaming API**, a separate
service (on Azure) backed by Backblaze B2. This site only calls it; it holds no streaming
secrets.

```
Admin browser ──POST /api/upload/video/init──▶ streaming API   (signed part URLs)
      └──PUT 16 MB parts in parallel──▶ Backblaze B2            (no Authorization header)
      └──POST …/complete──▶ API encodes to HLS (1080p–240p) and a poster
      └──GET /api/upload/status/:uploadId every 2.5 s until completed / failed (Retry re-processes)
Viewer ──GET /api/stream/:videoId/play──▶ short-lived signed HLS URL ──▶ hls.js / native HLS
       ──POST /api/watch-progress (every 15 s, pause, end, tab hidden), GET to resume
```

## Configuration

| Variable                     | Value                                                                        |
| ---------------------------- | ---------------------------------------------------------------------------- |
| `NEXT_PUBLIC_STREAM_API_URL` | The API's address, no trailing slash. Local backend: `http://localhost:5050` |

Done by the streaming API's owner (not this repo):

- The site's origins (`http://localhost:3000`, the production domain) are in the API's
  `CORS_ORIGINS` and in the Backblaze bucket's CORS (which must expose `ETag`).
- Admin accounts have the Firebase custom claim `admin: true`. After it's set, the admin clicks
  **Check again** on the admin notice (or signs out and in).
- The API verifies Firebase ID tokens for **its** Firebase project, so the site's
  `NEXT_PUBLIC_FIREBASE_*` config must point at the same project.

## Code

| Where                                                         | What                                                        |
| ------------------------------------------------------------- | ----------------------------------------------------------- |
| `src/features/streaming/services/stream-api.client.ts`        | Typed calls to every endpoint; errors carry the API message |
| `src/features/streaming/services/upload-video.client.ts`      | The API's tested upload helper (parallel parts, retries)    |
| `src/features/streaming/hooks/use-stream-upload.ts`           | Upload → processing → completed / failed, with retry        |
| `src/features/catalog/hooks/use-video-source.ts`              | `/play` → hls.js or native HLS, quality levels, recovery    |
| `src/app/admin/videos/` + `features/admin/components/video-*` | Admin → Videos: upload, list, edit, poster, retry, delete   |

The catalogue links a film, episode or Short to its video as `stream:<videoId>`; episodes are
sent with `seriesId` = the title's id. Shorts are `teaser` videos (always free).

## Payment

The API plays `isFree` videos to anyone and paid videos to **any signed-in user**: it doesn't
know who has paid. The site gates playback itself (passes plus the free daily minutes).
Server-side enforcement needs a backend change once the API can read passes, e.g. from
`entitlements/{uid}` in Firestore or a custom claim.

## Troubleshooting

- **CORS error** on an API call, or on the PUT to `backblazeb2.com`: the origin is missing from
  the API's or the bucket's CORS.
- **403 "admin access required"**: the account lacks the `admin` claim.
- **401 on every signed-in call**: the site and the API use different Firebase projects.
- **500 on the first list call**: the API is creating a Firestore index; retry in 1–2 minutes.

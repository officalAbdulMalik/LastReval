# Video pipeline (Google Cloud)

LastReveal stores, encodes and serves its own videos on Google Cloud. No third-party video
service is involved.

```
Admin browser ──(1) Server Action: startVideoUploadAction──▶ website
      │                     creates videos/{id}, opens a resumable upload session
      └──(2) PUT 8 MB chunks ──▶ gs://MEDIA_BUCKET/sources/{id}/source
Admin browser ──(3) finishVideoUploadAction──▶ website ──▶ Cloud Run job (worker/)
                                     ffmpeg: 360p–1080p HLS + thumbnail
                                     ──▶ gs://MEDIA_BUCKET/hls/{id}/…, gs://PUBLIC_MEDIA_BUCKET/thumbnails/{id}.jpg
                                     ──▶ videos/{id}: progress, then ready / failed
Admin page follows videos/{id} live and marks the episode, film or Short ready.

Viewer ──(a) getPlaybackUrlAction──▶ website: checks pass → token (4 h)
       ──(b) GET /api/play/{id}/master.m3u8?t=… ──▶ website rewrites playlists:
                 full length with a pass (or for Shorts), cut after the free preview otherwise;
                 every segment is a signed Cloud Storage link that expires with the token
       ──(c) segments straight from Cloud Storage
```

Code: `src/features/media/` (storage, encoder start, playback tokens, playlists),
`src/features/admin/actions/media.actions.ts` (admin uploads),
`src/app/api/play/[videoId]/[...path]/route.ts` (playlists), `worker/` (the encoder job).

## One-time setup

You need the Firebase project on the **Blaze** (pay-as-you-go) plan, and the
[gcloud CLI](https://cloud.google.com/sdk/docs/install) signed in to an owner of the project.
Replace the values in the first block, then run the rest in order.

```bash
PROJECT=your-firebase-project-id
REGION=us-central1
MEDIA_BUCKET=$PROJECT-media
PUBLIC_MEDIA_BUCKET=$PROJECT-public-media
SITE=https://your-site.example
# The service account in FIREBASE_SERVICE_ACCOUNT_KEY (client_email in its JSON key):
WEBSITE_SA=firebase-adminsdk-xxxxx@$PROJECT.iam.gserviceaccount.com

gcloud config set project $PROJECT
gcloud services enable run.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com storage.googleapis.com
```

### 1. Buckets

```bash
gcloud storage buckets create gs://$MEDIA_BUCKET --location=$REGION \
  --uniform-bucket-level-access --public-access-prevention
gcloud storage buckets create gs://$PUBLIC_MEDIA_BUCKET --location=$REGION \
  --uniform-bucket-level-access
gcloud storage buckets add-iam-policy-binding gs://$PUBLIC_MEDIA_BUCKET \
  --member=allUsers --role=roles/storage.objectViewer
```

The browser uploads to the media bucket and `hls.js` fetches segments from it, so it needs CORS
for your site (and `http://localhost:3000` while developing):

```bash
cat > cors.json <<EOF
[{
  "origin": ["$SITE", "http://localhost:3000"],
  "method": ["GET", "PUT"],
  "responseHeader": ["Content-Type", "Content-Range", "Range"],
  "maxAgeSeconds": 3600
}]
EOF
gcloud storage buckets update gs://$MEDIA_BUCKET --cors-file=cors.json
```

### 2. Permissions

The website's service account creates uploads, reads playlists, signs segment links and starts
the encoder:

```bash
for BUCKET in $MEDIA_BUCKET $PUBLIC_MEDIA_BUCKET; do
  gcloud storage buckets add-iam-policy-binding gs://$BUCKET \
    --member=serviceAccount:$WEBSITE_SA --role=roles/storage.objectAdmin
done
```

The encoder gets its own service account:

```bash
gcloud iam service-accounts create lastreveal-encoder --display-name="LastReveal encoder"
ENCODER_SA=lastreveal-encoder@$PROJECT.iam.gserviceaccount.com
for BUCKET in $MEDIA_BUCKET $PUBLIC_MEDIA_BUCKET; do
  gcloud storage buckets add-iam-policy-binding gs://$BUCKET \
    --member=serviceAccount:$ENCODER_SA --role=roles/storage.objectAdmin
done
gcloud projects add-iam-policy-binding $PROJECT \
  --member=serviceAccount:$ENCODER_SA --role=roles/datastore.user
```

### 3. Encoder job

Builds `worker/` with Cloud Build and creates the job. Run from the repository root.

```bash
gcloud run jobs deploy lastreveal-encoder --source worker --region $REGION \
  --service-account $ENCODER_SA --cpu 4 --memory 4Gi --task-timeout 6h --max-retries 0 \
  --set-env-vars MEDIA_BUCKET=$MEDIA_BUCKET,PUBLIC_MEDIA_BUCKET=$PUBLIC_MEDIA_BUCKET
gcloud run jobs add-iam-policy-binding lastreveal-encoder --region $REGION \
  --member=serviceAccount:$WEBSITE_SA --role=roles/run.jobsExecutorWithOverrides
```

Run the same `deploy` command again after changing anything in `worker/`.

### 4. Website settings

In `.env.local` (and the hosting provider's environment):

```bash
MEDIA_BUCKET=<value of $MEDIA_BUCKET>
PUBLIC_MEDIA_BUCKET=<value of $PUBLIC_MEDIA_BUCKET>
ENCODER_REGION=<value of $REGION>
ENCODER_JOB=lastreveal-encoder
PLAYBACK_TOKEN_SECRET=<output of: openssl rand -hex 32>
FIREBASE_SERVICE_ACCOUNT_KEY=<base64 of the service account JSON key>
```

Then deploy the Firestore rules (they add the admin-readable `videos` collection):

```bash
npx firebase-tools@latest deploy --only firestore:rules
```

Restart the site. The admin's "Uploads aren't set up" notice disappears once every value is set.

## Operating it

- **Encoding logs:** Cloud Console → Cloud Run → Jobs → `lastreveal-encoder` → Executions.
  A failed run marks the video `failed`; the admin can upload the file again.
- **Speed and limits:** with 4 CPUs the job encodes all qualities faster than real time for
  1080p sources. Segments are uploaded and deleted as they are made, so memory use doesn't grow
  with the length of the video. The job reads the source with a one-hour access token; an
  encode that needs more than an hour on a single read may fail. Raise `--cpu` if that happens.
- **Costs:** Cloud Run is billed only while a job runs. Viewing is billed as Cloud Storage
  egress (about $0.12/GB). To lower it, put Cloud CDN in front of the media bucket later; only
  the segment signing in `media-storage.service.ts` would change.
- **Videos from the old Bunny library** no longer play. Those titles, episodes and Shorts show
  "No video" in the admin until they are moved (below) or a file is uploaded again.
- **Deleting** a title or episode removes its catalogue entry only; its files stay in the
  buckets.

## Moving off Bunny (one time)

`scripts/migrate-from-bunny.mts` moves what is still on Bunny into this pipeline: every film,
episode and Short whose video is on Bunny Stream, and every backdrop on the Bunny CDN. It needs
the one-time setup above to be finished, Node 22.18+ and `ffmpeg` on your computer, and Bunny
still serving the files.

First see what it would move. This changes nothing and checks that Bunny answers for each file:

```bash
node --env-file=.env.local scripts/migrate-from-bunny.mts --dry-run
```

If the files show `NOT reachable (HTTP 403)`, the pull zone probably only answers your site:
add `--referer https://your-site.example` (the address the site was served from). Then run it:

```bash
node --env-file=.env.local scripts/migrate-from-bunny.mts --referer https://your-site.example
```

For each video it copies the best quality Bunny has into an MP4 (no re-encoding), uploads it as
a new source, and starts the encoder job. Once a video is encoded, the catalogue entries that
still play the Bunny file switch to the new one (episodes also get their exact length). Shorts
are free to watch; films and episodes need a pass. Backdrops are copied to
`PUBLIC_MEDIA_BUCKET/backdrops/` and switched straight away.

The script waits until every video is encoded, then lists anything it couldn't move. It is safe
to run again: a video already copied isn't copied twice, and an entry the admin changed in the
meantime is left alone. Make sure `FIRESTORE_EMULATOR_HOST` isn't set, or it reads the emulator
instead of the real catalogue.

When it reports "Everything is off Bunny", check the site, then:

- remove `new URL("https://*.b-cdn.net/**")` from `images.remotePatterns` in `next.config.ts`,
- delete `scripts/migrate-from-bunny.mts` and this section,
- remove the `*BUNNY*` values from `.env.local` and the hosting provider, and close the Bunny
  account.

# LastReveal — Software Requirements Document (SRD)

|                      |                                                                                                                             |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| **Product**          | LastReveal — streaming platform for original dramas, films, series and Shorts                                               |
| **Clients**          | Web (Next.js) · iOS app · Android app                                                                                       |
| **Backend**          | Firebase (Authentication, Cloud Firestore, Cloud Storage, Hosting/App Hosting, Cloud Functions, Analytics, Cloud Messaging) |
| **Document version** | 1.0 — MVP                                                                                                                   |
| **Status legend**    | ✅ built in the web MVP · 🟡 partially built · ⬜ not started                                                               |

---

## 1. Purpose and scope

### 1.1 Purpose

This document defines what LastReveal must do (functional requirements), how well it must do it (non-functional requirements), the data it stores, and how the web and mobile apps share one Firebase backend. It is the single reference for design, engineering, QA and product.

### 1.2 Product summary

LastReveal is a watch-only streaming service. Viewers browse a catalogue of **series** (short episodes) and **films**, watch them in a full-featured player, scroll a vertical **Shorts** feed, save titles to **My List**, resume where they left off, and join the conversation in **comments**. Watching is free and needs no account; an account unlocks personal features.

### 1.3 In scope (MVP)

Catalogue browsing, title details, video playback, Shorts, search, authentication, My List, watch progress / Continue watching, comments, Shorts likes, account page, help/legal pages, responsive web for phone, tablet and desktop.

### 1.4 Out of scope (MVP) — planned later

Paid plans and billing, multiple profiles per account, downloads/offline, admin CMS, content upload pipeline, recommendations engine, parental controls, notifications, localisation, TV apps.

### 1.5 Definitions

| Term         | Meaning                                  |
| ------------ | ---------------------------------------- |
| Title / Show | A series or a film in the catalogue      |
| Series       | A title made of numbered episodes        |
| Film         | A single feature-length title            |
| Short        | A vertical (9:16) clip promoting a title |
| My List      | A viewer's saved titles                  |
| Progress     | Last playback position per title         |
| Guest        | A visitor who is not signed in           |

---

## 2. Users and roles

| Role                  | Description       | Capabilities                                                                           |
| --------------------- | ----------------- | -------------------------------------------------------------------------------------- |
| **Guest**             | Not signed in     | Browse, search, watch, view Shorts, read comments                                      |
| **Viewer**            | Signed-in account | Everything a guest can do + My List, progress sync, comment, like Shorts, account page |
| **Admin** _(phase 2)_ | LastReveal staff  | Manage catalogue, media, featured rows, moderate comments                              |

---

## 3. System overview

```
 ┌──────────────┐   ┌──────────────┐   ┌──────────────┐
 │  Web (Next)  │   │   iOS app    │   │ Android app  │
 └──────┬───────┘   └──────┬───────┘   └──────┬───────┘
        │  Firebase SDKs (Auth, Firestore, Storage, Analytics, FCM)
 ┌──────▼──────────────────▼──────────────────▼───────┐
 │                     Firebase                        │
 │  Auth · Firestore (+ Security Rules) · Storage      │
 │  Cloud Functions (phase 2) · Hosting · Analytics    │
 └─────────────────────────────────────────────────────┘
        │
 ┌──────▼─────────────────────────────────────────────┐
 │ Streaming API (Azure): uploads → Backblaze B2,      │
 │ HLS 1080p–240p, signed playback, watch progress     │
 └─────────────────────────────────────────────────────┘
```

**Catalogue source.** In the MVP the catalogue (titles, episodes, artwork, video URLs) ships with the web app as typed data behind a service layer (`src/features/catalog/services/catalog.service.ts`). This keeps pages prerendered and instant. Phase 2 moves the catalogue into Firestore (`titles`, `titles/{id}/episodes`) managed by an admin CMS; only the service bodies change. Mobile apps should read the catalogue from Firestore from day one (see §8.1).

**Per-user and community data** (accounts, My List, progress, comments, likes) lives in Cloud Firestore and is protected by security rules (`firestore.rules`).

---

## 4. Functional requirements

Each requirement has an ID, priority (**M**ust / **S**hould / **C**ould), the platforms it applies to, and its MVP status on web.

### 4.1 Authentication — `AUTH`

| ID      | Requirement                                                                   | Pri              | Platforms          | Web |
| ------- | ----------------------------------------------------------------------------- | ---------------- | ------------------ | --- |
| AUTH-01 | Viewers can create an account with name, email and password (min 8 chars).    | M                | Web, iOS, Android  | ✅  |
| AUTH-02 | Viewers can sign in with email and password.                                  | M                | All                | ✅  |
| AUTH-03 | Viewers can sign in with Google.                                              | M                | All                | ✅  |
| AUTH-04 | Sign in with Apple. Required on iOS whenever another social login is offered. | M                | iOS (web optional) | ⬜  |
| AUTH-05 | Viewers can request a password-reset email.                                   | M                | All                | ✅  |
| AUTH-06 | Viewers can sign out.                                                         | M                | All                | ✅  |
| AUTH-07 | On first sign-in a `users/{uid}` profile document is created.                 | M                | All                | ✅  |
| AUTH-08 | After signing in, viewers return to the page they came from (same-site only). | S                | Web                | ✅  |
| AUTH-09 | Auth errors are shown in plain language; technical codes are never shown.     | M                | All                | ✅  |
| AUTH-10 | Session persists across app restarts.                                         | M                | All                | ✅  |
| AUTH-11 | Viewers can delete their account and data.                                    | M (store policy) | All                | ⬜  |
| AUTH-12 | Email verification before commenting.                                         | S                | All                | ⬜  |

### 4.2 Catalogue and discovery — `CAT`

| ID     | Requirement                                                                                                             | Pri         | Web |
| ------ | ----------------------------------------------------------------------------------------------------------------------- | ----------- | --- |
| CAT-01 | Home shows a rotating hero of featured titles (auto-advance 8 s, pause control, manual dots, reduced-motion respected). | M           | ✅  |
| CAT-02 | Home shows Continue watching (signed-in only), New & Popular grid, Top 10, and a spotlight banner.                      | M           | ✅  |
| CAT-03 | New & Popular grid sorts by Trending, Top rated, New releases and filters to Films or Series.                           | M           | ✅  |
| CAT-04 | Multi-select genre filter with "All genres" reset and an empty state.                                                   | M           | ✅  |
| CAT-05 | "Show more" reveals further results in pages of 12.                                                                     | S           | ✅  |
| CAT-06 | Series page and Films page: ranked row, "All" row, one row per genre.                                                   | M           | ✅  |
| CAT-07 | Poster cards show artwork, title, year, views, rating, age rating, format and length, plus "New"/"New episodes" tags.   | M           | ✅  |
| CAT-08 | Catalogue managed in Firestore via admin CMS.                                                                           | M (phase 2) | ⬜  |
| CAT-09 | Personalised recommendations ("Because you watched…").                                                                  | C           | ⬜  |

### 4.3 Title details — `TTL`

| ID     | Requirement                                                                                                      | Pri | Web |
| ------ | ---------------------------------------------------------------------------------------------------------------- | --- | --- |
| TTL-01 | Each title has a details page: backdrop, title, age rating, year, genre, length, star rating, synopsis, creator. | M   | ✅  |
| TTL-02 | Primary actions: Play (episode 1 or film) and My List toggle.                                                    | M   | ✅  |
| TTL-03 | Series list every episode with thumbnail, number, title and duration.                                            | M   | ✅  |
| TTL-04 | A details fact sheet (format, episodes/runtime, genre, year, age rating, rating, views, creator).                | M   | ✅  |
| TTL-05 | Comments section.                                                                                                | M   | ✅  |
| TTL-06 | "More like this" row (same genre first).                                                                         | M   | ✅  |
| TTL-07 | Unknown titles show the 404 page and are excluded from search indexing.                                          | M   | ✅  |
| TTL-08 | Cast & crew, trailers, seasons.                                                                                  | S   | ⬜  |

### 4.4 Video playback — `PLY`

| ID     | Requirement                                                                         | Pri               | Web |
| ------ | ----------------------------------------------------------------------------------- | ----------------- | --- |
| PLY-01 | Play/pause, seek bar, ±10 s skip, mute, fullscreen, elapsed/total time.             | M                 | ✅  |
| PLY-02 | Keyboard: Space/K play-pause, ←/→ seek 10 s, M mute, F fullscreen.                  | M                 | ✅  |
| PLY-03 | Controls auto-hide during playback and reappear on pointer/touch.                   | M                 | ✅  |
| PLY-04 | Buffering spinner; "couldn't load" state with Try again.                            | M                 | ✅  |
| PLY-05 | Poster artwork shows until playback starts.                                         | S                 | ✅  |
| PLY-06 | "Up next" card at the end of an episode; Next-episode control.                      | M                 | ✅  |
| PLY-07 | Progress saved every 10 s and on pause/end for signed-in viewers; resume on return. | M                 | ✅  |
| PLY-08 | Episode list beside the player highlights the episode playing.                      | M                 | ✅  |
| PLY-09 | Adaptive streaming (HLS/DASH) with multiple renditions.                             | M (phase 2)       | ✅  |
| PLY-10 | Subtitles/captions (WebVTT) and audio tracks.                                       | M (accessibility) | ⬜  |
| PLY-11 | Playback speed, picture-in-picture, AirPlay/Chromecast.                             | S                 | ⬜  |
| PLY-12 | DRM (Widevine/FairPlay) for licensed content.                                       | C                 | ⬜  |
| PLY-13 | Required media credits displayed for open-licence sample media.                     | M                 | ✅  |

### 4.5 Shorts — `SHT`

| ID     | Requirement                                                                                           | Pri | Web                          |
| ------ | ----------------------------------------------------------------------------------------------------- | --- | ---------------------------- |
| SHT-01 | Vertical feed, one short per screen, snap scrolling; desktop up/down buttons.                         | M   | ✅                           |
| SHT-02 | Short in view autoplays muted and loops; others pause; tap to unmute.                                 | M   | ✅                           |
| SHT-03 | Like (signed-in), live like count, comments link, share (native share or copy link), save to My List. | M   | ✅                           |
| SHT-04 | "Watch <title>" opens the full title.                                                                 | M   | ✅                           |
| SHT-05 | Dedicated vertical masters for Shorts (9:16 encodes).                                                 | S   | ⬜ (cropped landscape today) |

### 4.6 Library — `LIB`

| ID     | Requirement                                                                      | Pri | Web |
| ------ | -------------------------------------------------------------------------------- | --- | --- |
| LIB-01 | My List add/remove from hero, title page, watch page, spotlight and Shorts.      | M   | ✅  |
| LIB-02 | My List page shows saved titles (newest first) with empty and signed-out states. | M   | ✅  |
| LIB-03 | Continue watching shows up to 12 recent titles, hides finished (≥95 %) ones.     | M   | ✅  |
| LIB-04 | Library syncs live across devices/tabs.                                          | M   | ✅  |
| LIB-05 | Remove from Continue watching.                                                   | S   | ⬜  |

### 4.7 Comments and engagement — `SOC`

| ID     | Requirement                                                                               | Pri                      | Web |
| ------ | ----------------------------------------------------------------------------------------- | ------------------------ | --- |
| SOC-01 | Anyone can read the latest 50 comments on a title, live.                                  | M                        | ✅  |
| SOC-02 | Signed-in viewers can post a comment of 1–500 characters.                                 | M                        | ✅  |
| SOC-03 | Authors can delete their own comments.                                                    | M                        | ✅  |
| SOC-04 | Guests see a "Sign in to join the conversation" prompt that returns them to the comments. | M                        | ✅  |
| SOC-05 | Report a comment; admin moderation queue; profanity filter.                               | M (before public launch) | ⬜  |
| SOC-06 | Comment pagination ("Load more").                                                         | S                        | ⬜  |
| SOC-07 | Replies and comment likes.                                                                | C                        | ⬜  |
| SOC-08 | Rate-limit comments (e.g. 1 per 10 s per user) via Cloud Function.                        | S                        | ⬜  |

### 4.8 Search — `SRC`

| ID     | Requirement                                                                            | Pri         | Web |
| ------ | -------------------------------------------------------------------------------------- | ----------- | --- |
| SRC-01 | Search titles, genres and creators; results ranked by popularity.                      | M           | ✅  |
| SRC-02 | Empty query shows genre shortcuts and popular titles; no-results state.                | M           | ✅  |
| SRC-03 | Query validated (trimmed, max 100 chars).                                              | M           | ✅  |
| SRC-04 | Full-text search service (Algolia/Typesense extension) once catalogue is in Firestore. | S (phase 2) | ⬜  |

### 4.9 Account and support — `ACC`

| ID     | Requirement                                                                 | Pri | Web |
| ------ | --------------------------------------------------------------------------- | --- | --- |
| ACC-01 | Account page: name, email, member-since, library counts, sign out.          | M   | ✅  |
| ACC-02 | Edit display name.                                                          | S   | ⬜  |
| ACC-03 | Help centre FAQ with contact email.                                         | M   | ✅  |
| ACC-04 | About, Terms and Privacy pages (legal text must be reviewed before launch). | M   | 🟡  |

### 4.10 Passes and payments (website) — `PAY`

Pricing follows the short-drama and streaming norm: free sampling, then a cheap no-commitment pass or a monthly plan. Payments run through Stripe Checkout (hosted by Stripe; card details never reach LastReveal).

| ID     | Requirement                                                                                                                                                                                                                                             | Pri | Web |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --- | --- |
| PAY-01 | Without a pass, viewers get 3 free minutes per 24 hours (`NEXT_PUBLIC_FREE_PREVIEW_SECONDS`), shared by every film and episode; only time actually watched counts. Kept on the account when signed in, in the browser when signed out. Shorts are free. | M   | ✅  |
| PAY-02 | When the free minutes run out the player stops and a dialog asks the viewer to get a pass; its button opens the Plans page.                                                                                                                             | M   | ✅  |
| PAY-03 | Daily Pass: $1.09, one-off payment, 24 hours of full access; buying again adds 24 hours.                                                                                                                                                                | M   | ✅  |
| PAY-04 | Monthly Pass: $19.99 a month, auto-renewing Stripe subscription; cancelling keeps access to the end of the paid month.                                                                                                                                  | M   | ✅  |
| PAY-05 | Plans page with both passes and FAQ; "Get a pass" in the header for viewers without one.                                                                                                                                                                | M   | ✅  |
| PAY-06 | Account shows the pass, when it ends or renews, and opens Stripe's billing portal for the Monthly Pass.                                                                                                                                                 | M   | ✅  |
| PAY-07 | A pass is recorded from the success page and from Stripe's webhook, counted once per checkout.                                                                                                                                                          | M   | ✅  |
| PAY-08 | Video URLs are signed and short-lived; without a pass the server only signs the free preview of each video, so copying a stream URL can't bypass the limit.                                                                                             | S   | ✅  |
| PAY-09 | Passes in the mobile apps (Apple and Google require in-app purchase for digital content bought in an app).                                                                                                                                              | S   | ⬜  |

---

## 5. Mobile apps (iOS and Android)

The apps use the same Firebase project, data model and security rules as the web.

### 5.1 Stack (decided)

The apps are built with **Flutter** in `mobile/` (one codebase for iOS and Android). Code rules and
architecture are in [`mobile/AGENTS.md`](../mobile/AGENTS.md).

| Concern          | Choice                                                                       |
| ---------------- | ---------------------------------------------------------------------------- |
| State management | **Bloc** (`flutter_bloc`): Cubits for simple state, Blocs for streams        |
| Navigation       | `go_router` with deep links matching the web URLs                            |
| Dependencies     | `RepositoryProvider` (feature-first, layered: presentation/bloc/domain/data) |
| Backend          | FlutterFire: Auth, Firestore, Storage, Analytics, Crashlytics, FCM           |
| Video            | `video_player` (MP4 now, HLS in phase 2)                                     |
| Testing          | `flutter_test`, `bloc_test`, `mocktail`, `integration_test`                  |

### 5.2 App screens

Splash → Onboarding (optional) → Home (tabs: **Home**, **Shorts**, **Search**, **My List**, **Account**) → Title details → Player (full-screen, landscape) → Sign in / Create account / Reset password → Help & legal (web views).

### 5.3 App-specific requirements

| ID     | Requirement                                                                                | Pri |
| ------ | ------------------------------------------------------------------------------------------ | --- |
| APP-01 | Bottom tab navigation with the five tabs above.                                            | M   |
| APP-02 | Full-screen landscape player with system controls, lock-screen/Now Playing info.           | M   |
| APP-03 | Picture-in-picture (iOS AVPictureInPicture, Android PiP).                                  | S   |
| APP-04 | AirPlay (iOS) and Chromecast (both).                                                       | S   |
| APP-05 | Sign in with Apple on iOS (App Store rule 4.8).                                            | M   |
| APP-06 | Deep links / universal links: `lumora.app/title/{id}`, `/watch/{id}/{episode}`, `/shorts`. | M   |
| APP-07 | Push notifications via FCM: new episodes of titles in My List (opt-in).                    | S   |
| APP-08 | Downloads for offline viewing with expiry (requires DRM-capable streams).                  | C   |
| APP-09 | Shorts feed uses native vertical pager with prefetch of the next clip.                     | M   |
| APP-10 | In-app account deletion (App Store 5.1.1(v), Google Play policy).                          | M   |
| APP-11 | Dark theme only, using the same design tokens as the web (§9).                             | M   |
| APP-12 | Crash reporting (Firebase Crashlytics) and analytics events (§7.4).                        | M   |
| APP-13 | Minimum OS: iOS 16, Android 8 (API 26).                                                    | M   |

---

## 6. Data model (Cloud Firestore)

### 6.1 Collections in use (MVP)

```
users/{uid}
  displayName: string (≤60)
  email: string
  createdAt: timestamp (server)

users/{uid}/myList/{showId}
  addedAt: timestamp (server)

users/{uid}/settings/playback
  autoplayNext: bool (default true)
  shortsStartMuted: bool (default true)
  updatedAt: timestamp (server)

users/{uid}/progress/{showId}
  episode: int (0 for films)
  position: number (seconds)
  duration: number (seconds, >0)
  updatedAt: timestamp (server)

shows/{showId}/comments/{commentId}
  uid: string (author)
  displayName: string (≤60)
  text: string (1–500)
  createdAt: timestamp (server)

shorts/{shortId}/likes/{uid}
  createdAt: timestamp (server)

admin/{uid}                        (empty doc; added in the Firebase console only)

shows/{showId}                     the catalogue, written by admins
  title (1–120), synopsis (≤2000), format: series|film, genre, ageRating, year, rating (0–5),
  viewCount, creator { name, initials }, art (drawn fallback), backdropUrl?,
  highlight?, featuredLabel?, featuredOrder?, topRank? (1–10), spotlight: bool,
  published: bool, episodeCount (published episodes), runtimeMinutes? (films),
  video? (films), mediaCredit?, updatedAt: timestamp (server)

shows/{showId}/episodes/{number}   doc id = number (1, 2, 3 … across all seasons)
  season (≥1), number, title, synopsis, durationSeconds, video?, published, updatedAt

shorts/{shortId}
  showId, caption (1–200), order, video?, published, updatedAt

video (embedded map)
  provider: gcs|url, status: uploading|processing|ready|failed,
  url (gcs: /api/play/<videoId>/master.m3u8, signed on request; url: a plain file),
  thumbnailUrl?, videoId?, credit?

videos/{videoId}                   uploaded videos (server and encoder job only; admins read)
  title, status, access: free|pass, progress (0–1), durationSeconds?, thumbnailUrl?, error?,
  createdAt, updatedAt
```

Viewers only see documents with `published: true`; an episode, film or Short can only be published once its `video.status` is `ready`.

Passes (written only by the website's server after Stripe confirms a payment):

```
entitlements/{uid}            plan ('daily'|'monthly'), expiresAt, cancelAtPeriodEnd,
                              customerId, subscriptionId, updatedAt
billingSessions/{sessionId}   uid, plan, countedAt   (server only: stops a payment counting twice)
```

### 6.2 Collections planned (later)

```
creators/{creatorId}        name, avatar
reports/{reportId}          target, reason, reporterUid, status
```

Use distributed counters or Cloud Functions to maintain `likeCount` / `commentCount` at scale (the MVP counts like documents directly).

### 6.3 Security rules (summary of `firestore.rules`)

- Users read/write only their own `users/{uid}` tree; profile fields are whitelisted, `createdAt` must be the server time.
- My List and progress documents are owner-only, keys whitelisted, numbers validated, show ids must match `^[a-z0-9-]{1,80}$`.
- Comments: public read; create only as yourself with whitelisted keys and 1–500 characters; no edits; delete only your own.
- Likes: public read; create/delete only the document named after your own uid.
- Catalogue (`shows`, `episodes`, `shorts`): anyone reads published documents; only uids listed in `admin/{uid}` read drafts and write, with every field validated and publishing blocked until the video is ready.
- `admin`: a user can read only their own entry; nobody can write it from an app.
- `videos`, `uploadJobs`, `watchProgress`: the streaming API's own records. Closed to apps; read and written only through the API.
- `entitlements`: a user can read only their own pass; nobody can write it from an app (the server uses the Admin SDK). `billingSessions` is closed to apps entirely.
- Everything else is denied.

### 6.4 Media storage

Videos live on the streaming API (a separate service on Azure) in a private Backblaze B2 bucket:
sources, adaptive HLS (1080p–240p, never above the source) and posters. The site never talks to
B2 except for the upload PUTs and the signed addresses the API hands out. Integration:
`docs/STREAMING.md`.

Title backdrop images stay in a public Cloud Storage bucket (`backdrops/<showId>-<timestamp>.<ext>`).

---

## 7. Non-functional requirements

### 7.1 Performance

| ID     | Requirement                                                                                   |
| ------ | --------------------------------------------------------------------------------------------- |
| NFR-P1 | Catalogue pages are prerendered; Largest Contentful Paint ≤ 2.5 s on 4G mid-range phones.     |
| NFR-P2 | Video start (time to first frame) ≤ 2 s on broadband; player shows buffering state otherwise. |
| NFR-P3 | Firestore listeners scoped and limited (comments 50, progress 12).                            |
| NFR-P4 | Artwork is vector (crisp at any size); animations pause off-screen and for reduced motion.    |

### 7.2 Responsiveness

| ID     | Requirement                                                                             | Web                                 |
| ------ | --------------------------------------------------------------------------------------- | ----------------------------------- |
| NFR-R1 | No horizontal page scrolling from 360 px to 1920 px wide.                               | ✅ verified at 375, 768, 1024, 1440 |
| NFR-R2 | Header: two-row layout below 1024 px with scrollable nav (edge fade); single row above. | ✅                                  |
| NFR-R3 | Touch targets ≥ 44 × 44 px.                                                             | ✅                                  |

### 7.3 Accessibility (WCAG 2.2 AA)

Semantic landmarks and headings, visible focus on every control, labelled form fields with linked errors, ARIA tabs and carousel semantics, reduced-motion support, text contrast ≥ 4.5:1, player fully keyboard operable. Captions (PLY-10) are required before public launch.

### 7.4 Analytics (Firebase Analytics / GA4)

Events: `sign_up`, `login`, `title_view`, `play_start`, `play_progress` (25/50/75/95 %), `play_complete`, `my_list_add`, `my_list_remove`, `comment_post`, `short_view`, `short_like`, `search` (query length only, never the text of personal data).

### 7.5 Security and privacy

- Firebase web config is public by design; all protection is in security rules (§6.3).
- No secrets in client code; `.env.local` is git-ignored; `.env.example` documents variables.
- All external input validated with Zod on the client and enforced again by rules.
- Post-sign-in redirects accept same-site relative paths only.
- GDPR/CCPA: account deletion (AUTH-11), data export, cookie consent for analytics.
- Enable Firebase App Check (reCAPTCHA Enterprise on web, App Attest / Play Integrity on mobile) before launch.

### 7.6 Reliability and operations

Firebase daily backups of Firestore; error monitoring (Crashlytics on mobile, Sentry or Cloud Logging on web); uptime target 99.5 % for MVP.

---

## 8. Integration details

### 8.1 Client configuration

Web reads `NEXT_PUBLIC_FIREBASE_*` variables (see `.env.example`). Mobile apps use `GoogleService-Info.plist` (iOS) and `google-services.json` (Android) from the same Firebase project. If the web config is missing, the site still works for guests and shows "Sign-in isn't available yet".

### 8.2 Video

- **Upload (admin):** the title editor (films, episodes, Shorts) and **Admin → Videos** upload straight from the browser to Backblaze in parallel 16 MB parts, using signed URLs from the streaming API (`POST /api/upload/video/init`, then `complete`). Bytes never pass through the website. The API then encodes to HLS; the admin page polls `GET /api/upload/status/:uploadId` and marks the catalogue item `ready` with the real duration. Failed processing can be retried without re-uploading. Admin calls need the Firebase custom claim `admin: true` (set by the streaming API's owner); the site's own admin pages also need `admin/{uid}`.
- **Catalogue link:** a film, episode or Short stores `stream:<videoId>` (plus `videoId` and `uploadId`). Episodes are sent with `seriesId` = the title's id, its season and its number within the season. Shorts are `teaser` videos (always free).
- **Playback:** the player asks `GET /api/stream/:videoId/play` for a fresh signed HLS address every time it opens (never stored), then plays it with `hls.js`, or natively on Safari/iOS. Portrait videos get a 9:16 frame. Viewers can pick a quality (Auto by default) where `hls.js` runs. An expired address after a long pause is renewed once and playback resumes in place.
- **Access:** the API plays free videos to anyone and paid ones to any signed-in viewer; it doesn't know who paid. The site enforces passes itself: without one, playback draws on the shared free minutes (PAY-01). Signed-out viewers are asked to sign in for paid videos.
- **Watch progress:** saved through the API every 15 s and on pause, end, leaving the tab or closing the player; reopening resumes; Continue Watching reads `GET /api/watch-progress/continue-watching`.
- **Freshness:** the website caches the catalogue for about a minute; the app re-reads it after a minute and uses Firestore's offline cache.
- **Notifications:** the app subscribes to the topic `show-<showId>` for each title in My List. Admins send "new episode" messages to that topic from the Firebase console (optionally with custom data `showId` so tapping opens the title).
- **Known limits:** the catalogue entry is marked `ready` by an open admin page (reopening it catches up; processing runs on its own). **Payment is enforced only by the site**: any signed-in viewer can fetch a paid video's stream from the API directly. Closing that gap needs a small change on the streaming API once it can read passes (e.g. `entitlements/{uid}` in Firestore or a custom claim). Notifications are sent manually.

### 8.3 Hosting

Web: Firebase App Hosting (Next.js SSR) or Vercel. Mobile: App Store / Google Play.

---

## 9. Design system

Theme "Midnight Lime": background `#07070A`, surface `#111116`, raised `#1A1A21`, line `#26262F`, accent lime `#D4FF3A` on `#0B0D00`, danger `#FF7A7A`; fonts Sora (display) and Inter (body). All tokens live in `src/app/globals.css`; mobile apps mirror the same values.

---

## 10. Acceptance criteria (MVP)

1. A guest can browse every page, play any episode or film, and use Shorts on phone, tablet and desktop without horizontal scrolling.
2. A guest who taps My List, Like or Comment is taken to sign in and returned to where they were.
3. A viewer can create an account (email or Google), sign out and sign back in.
4. Saving a title updates My List instantly in every open tab.
5. Watching 30 s of an episode then reopening it resumes within 10 s of where they stopped, and the title appears in Continue watching.
6. A viewer can post and delete their own comment; another viewer cannot delete it (rules reject it).
7. Liking a short increments its count for all viewers; un-liking decrements it.
8. `npm run lint`, `npm run typecheck` and `npm run build` pass.

---

## 11. Roadmap

| Phase                | Scope                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------------------------- |
| **MVP (now)**        | Everything marked ✅ above                                                                                        |
| **Launch hardening** | Captions, moderation & reporting, account deletion, App Check, analytics events, legal review, Sign in with Apple |
| **Phase 2**          | Catalogue + media in Firestore/Storage, admin CMS, HLS streaming, mobile apps (Flutter), push notifications       |
| **Phase 3**          | Plans & billing (Stripe / in-app purchases), profiles, recommendations, downloads, TV apps                        |

## 12. Open questions

1. Business model: free with ads, subscription, or pay-per-episode?
2. Content source: commissioned originals or licensed catalogue (affects DRM)?
3. Moderation: in-house or a service (e.g. Perspective API)?
4. Target launch markets (affects localisation, age-rating systems and legal text).

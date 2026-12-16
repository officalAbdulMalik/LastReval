# Testing LastReveal locally

Sign-up, comments, likes and My List can be tested end to end without touching the real
Firebase project, using the Firebase emulators. Accounts and data created this way exist only
on your machine. `npm run emulators` loads them from `.emulator-data/` (git-ignored) and saves
them back when you stop the emulators with Ctrl+C. To save without stopping, run
`npx firebase-tools emulators:export ./.emulator-data --force`.

## 1. Start the emulators

Requires Java 11+.

```bash
npm run emulators
```

Emulator UI: http://127.0.0.1:4000 (see accounts, Firestore data, and password-reset emails).

## 2. Run the app against them

```bash
NEXT_PUBLIC_FIREBASE_USE_EMULATORS=true npm run dev
```

The flag is read at build/start time; without it the app uses the real project in `.env.local`.

## 3. Test account (emulator only)

| Field    | Value                |
| -------- | -------------------- |
| Name     | Test Viewer          |
| Email    | viewer@lumora.test   |
| Password | Lumora-Emulator-2026 |

These credentials are only valid in the emulator. Never reuse them on the real project.

## 4. Admin (emulator)

1. Make the test account an admin: in the emulator UI (http://127.0.0.1:4000 → Firestore) create the document `admin/<uid of the test account>` with no fields. On the real project, do the same in the Firebase console.
2. Run the site with emulators (`NEXT_PUBLIC_FIREBASE_USE_EMULATORS=true npm run dev`) and open http://localhost:3000/admin.
3. Click **New title** to add a film or series.
4. Video uploads and playback use the streaming API: set `NEXT_PUBLIC_STREAM_API_URL` in `.env.local` and restart the site. The streaming API verifies Firebase sign-ins against its own Firebase project, so test with the site **not** on the emulators, signed in to an account of that project; uploads also need the `admin: true` custom claim on that account (the streaming API's owner sets it). Open **Admin → Videos** to upload, or upload from a title page. Details: `docs/STREAMING.md`.

## 5. Passes and payments (Stripe test mode)

1. In `.env.local` set `STRIPE_SECRET_KEY` to your **test** secret key (`sk_test_…`) and, to see the paywall on short clips, `NEXT_PUBLIC_FREE_PREVIEW_SECONDS=20`. Restart the site.
2. Open a film: it stops once the free seconds are used, and a dialog offers **See passes**, which opens the Plans page. The free time is shared: switching to another video doesn't reset it. Signed in, it's kept on the account (`users/{uid}/usage/preview`); signed out, in the browser. It refills 24 hours after it was first used.
3. Buy with Stripe's test card `4242 4242 4242 4242`, any future date, any CVC. You land on the success page and the film now plays in full.
4. Account → **Manage subscription** (Monthly Pass) opens Stripe's billing portal. In Stripe test mode, save the portal settings once first (Dashboard → Settings → Billing → Customer portal).
5. Renewals and cancellations arrive by webhook. Locally, run the Stripe CLI with your test key (no `stripe login` needed), from the repo root:

   ```bash
   set -a; source .env.local; set +a
   stripe listen --api-key "$STRIPE_SECRET_KEY" --forward-to localhost:3000/api/stripe/webhook
   ```

   The first time, run `stripe listen --api-key "$STRIPE_SECRET_KEY" --print-secret` and put the `whsec_…` it prints in `STRIPE_WEBHOOK_SECRET`. Then cancel or resume the subscription in the billing portal (or the Stripe dashboard) and watch the Account page update.

6. In production also set `FIREBASE_SERVICE_ACCOUNT_KEY` (base64 of a Firebase service-account JSON key) and add a Stripe webhook endpoint for `https://<your site>/api/stripe/webhook` with the events `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `customer.subscription.created/updated/deleted` and `invoice.paid`.

## 6. Manual test checklist

- [ ] Create an account with the test details; you return to the page you came from.
- [ ] Header shows your initials; Account page shows name, email and "Member since".
- [ ] Sign out, then sign in again with the same details.
- [ ] Wrong password shows "That email and password don’t match."
- [ ] "Forgot password?" sends a reset link (visible in the emulator UI → Authentication).
- [ ] Play an episode for 15+ seconds, pause, reload: it resumes near the same point.
- [ ] The title appears in Continue watching on Home and My List.
- [ ] Add/remove a title with My List from the hero, title page, watch page and Shorts.
- [ ] Post a comment, see it appear instantly, delete it.
- [ ] Like a short; the count goes up; unlike; it goes down.
- [ ] Signed out: My List, comment and like controls send you to Sign in.

## 7. Automated checks

```bash
npm run format:check && npm run lint && npm run typecheck && npm run build
```

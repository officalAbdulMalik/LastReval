import "server-only";

import { z } from "zod";

// Secrets live in their own server-only module (not env.ts, which the browser also loads), so
// importing them from client code fails the build instead of leaking them.

const mediaSettingsSchema = z.object({
  /** Private Cloud Storage bucket for uploaded sources and encoded HLS (never public). */
  mediaBucket: z.string().min(3),
  /** Public-read Cloud Storage bucket for backdrops and video thumbnails. */
  publicBucket: z.string().min(3),
  /** Region of the Cloud Run job that encodes videos, e.g. us-central1. */
  encoderRegion: z.string().min(1),
  /** Name of the Cloud Run job that encodes videos (see worker/README.md). */
  encoderJob: z.string().min(1),
  /** Signs playback links. At least 32 random characters, e.g. `openssl rand -hex 32`. */
  playbackSecret: z.string().min(32),
});

export type MediaSettings = z.infer<typeof mediaSettingsSchema>;

const parsedMedia = mediaSettingsSchema.safeParse({
  mediaBucket: process.env.MEDIA_BUCKET,
  publicBucket: process.env.PUBLIC_MEDIA_BUCKET,
  encoderRegion: process.env.ENCODER_REGION,
  encoderJob: process.env.ENCODER_JOB,
  playbackSecret: process.env.PLAYBACK_TOKEN_SECRET,
});

/** Video and image storage settings. Null when `.env.local` doesn't set them. */
export const mediaSettings: MediaSettings | null = parsedMedia.success ? parsedMedia.data : null;

const stripeSecretsSchema = z.object({
  /** Stripe Dashboard → Developers → API keys → Secret key (`sk_test_…` while testing). */
  secretKey: z.string().startsWith("sk_"),
  /** Signing secret of the webhook endpoint (`whsec_…`). Optional until the webhook is set up. */
  webhookSecret: z.string().startsWith("whsec_").optional(),
});

export type StripeSecrets = z.infer<typeof stripeSecretsSchema>;

const parsedStripe = stripeSecretsSchema.safeParse({
  secretKey: process.env.STRIPE_SECRET_KEY,
  webhookSecret: process.env.STRIPE_WEBHOOK_SECRET || undefined,
});

/** Stripe keys for checkout and webhooks. Null when `.env.local` doesn't set them. */
export const stripeSecrets: StripeSecrets | null = parsedStripe.success ? parsedStripe.data : null;

const serviceAccountSchema = z.object({
  project_id: z.string().min(1),
  client_email: z.email(),
  private_key: z.string().min(1),
});

export type ServiceAccount = z.infer<typeof serviceAccountSchema>;

function parseServiceAccount(encoded: string | undefined): ServiceAccount | null {
  if (!encoded) return null;
  try {
    const json: unknown = JSON.parse(Buffer.from(encoded, "base64").toString("utf8"));
    const parsedAccount = serviceAccountSchema.safeParse(json);
    return parsedAccount.success ? parsedAccount.data : null;
  } catch {
    return null;
  }
}

/**
 * Firebase service account (base64 of the downloaded JSON key), used to record passes and to
 * reach Cloud Storage and Cloud Run for videos.
 * Not needed with the emulators. Firebase console → Project settings → Service accounts.
 */
export const firebaseServiceAccount = parseServiceAccount(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);

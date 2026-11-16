import "server-only";

import { z } from "zod";

// Secrets live in their own server-only module (not env.ts, which the browser also loads), so
// importing them from client code fails the build instead of leaking them.

const bunnySecretsSchema = z.object({
  /** Bunny Stream → Video library → API → API key. */
  streamApiKey: z.string().min(1),
  /** Bunny Storage → Storage zone → FTP & API access → Password. */
  storagePassword: z.string().min(1),
});

export type BunnySecrets = z.infer<typeof bunnySecretsSchema>;

const parsed = bunnySecretsSchema.safeParse({
  streamApiKey: process.env.BUNNY_STREAM_API_KEY,
  storagePassword: process.env.BUNNY_STORAGE_PASSWORD,
});

/** Bunny keys used by the admin's Server Actions. Null when `.env.local` doesn't set them. */
export const bunnySecrets: BunnySecrets | null = parsed.success ? parsed.data : null;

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
 * Firebase service account (base64 of the downloaded JSON key), used to record passes.
 * Not needed with the emulators. Firebase console → Project settings → Service accounts.
 */
export const firebaseServiceAccount = parseServiceAccount(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);

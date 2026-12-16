import { z } from "zod";

const firebaseConfigSchema = z.object({
  apiKey: z.string().min(1),
  authDomain: z.string().min(1),
  projectId: z.string().min(1),
  storageBucket: z.string().min(1),
  messagingSenderId: z.string().min(1),
  appId: z.string().min(1),
});

export type FirebaseConfig = z.infer<typeof firebaseConfigSchema>;

// Each variable is referenced by its full name so Next.js can inline it into the browser bundle.
const parsed = firebaseConfigSchema.safeParse({
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
});

/**
 * Public Firebase web config (safe to ship to the browser; access is enforced by
 * Firestore security rules). Null when `.env.local` isn't filled in yet.
 */
export const firebaseConfig: FirebaseConfig | null = parsed.success ? parsed.data : null;

/** When true, the app talks to the local Firebase emulators instead of the real project. */
export const firebaseEmulatorsEnabled = process.env.NEXT_PUBLIC_FIREBASE_USE_EMULATORS === "true";

const DEFAULT_FREE_PREVIEW_SECONDS = 180;
const parsedPreview = z.coerce
  .number()
  .int()
  .positive()
  .safeParse(process.env.NEXT_PUBLIC_FREE_PREVIEW_SECONDS);

/**
 * Free viewing for viewers without a pass, per 24 hours, shared by every film and episode
 * (3 minutes). Override with NEXT_PUBLIC_FREE_PREVIEW_SECONDS, e.g. to test the pay dialog.
 */
export const freePreviewSeconds = parsedPreview.success
  ? parsedPreview.data
  : DEFAULT_FREE_PREVIEW_SECONDS;

const parsedStreamApi = z.url().safeParse(process.env.NEXT_PUBLIC_STREAM_API_URL);

/**
 * Base address of the LastReveal streaming API (uploads, encoding, playback, watch progress),
 * without a trailing slash. Null when `.env.local` doesn't set NEXT_PUBLIC_STREAM_API_URL.
 */
export const streamApiUrl: string | null = parsedStreamApi.success
  ? parsedStreamApi.data.replace(/\/+$/, "")
  : null;

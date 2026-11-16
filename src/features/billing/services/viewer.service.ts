import "server-only";

import { getAdminAuth } from "@/lib/firebase-admin";

export type Viewer = { uid: string; email: string };

/** The signed-in viewer behind a Firebase ID token, or null if the token isn't valid. */
export async function viewerFromToken(idToken: string): Promise<Viewer | null> {
  const auth = getAdminAuth();
  if (!auth) return null;
  try {
    const token = await auth.verifyIdToken(idToken);
    return { uid: token.uid, email: token.email ?? "" };
  } catch {
    return null;
  }
}

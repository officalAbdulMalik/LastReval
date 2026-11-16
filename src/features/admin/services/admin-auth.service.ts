import "server-only";

import { z } from "zod";

import { firebaseConfig, firebaseEmulatorsEnabled } from "@/lib/env";
import { EMULATOR_HOST, FIRESTORE_EMULATOR_PORT } from "@/lib/firebase";

const tokenClaimsSchema = z.object({ sub: z.string().min(1) });

/** The uid a Firebase ID token claims to belong to. Not verified here; Firestore verifies it. */
function claimedUid(idToken: string): string | null {
  const payload = idToken.split(".")[1];
  if (!payload) return null;
  try {
    const claims = tokenClaimsSchema.safeParse(
      JSON.parse(Buffer.from(payload, "base64url").toString("utf8")),
    );
    return claims.success ? claims.data.sub : null;
  } catch {
    return null;
  }
}

function adminDocUrl(projectId: string, uid: string): string {
  const origin = firebaseEmulatorsEnabled
    ? `http://${EMULATOR_HOST}:${FIRESTORE_EMULATOR_PORT}`
    : "https://firestore.googleapis.com";
  return `${origin}/v1/projects/${projectId}/databases/(default)/documents/admins/${encodeURIComponent(uid)}`;
}

/**
 * True when the ID token belongs to a signed-in admin.
 *
 * Reads admins/{uid} from Firestore *as that user*. Firestore checks the token's signature and
 * expiry, and the rules only let a user read their own admins entry, so a successful read proves
 * both who the caller is and that they are an admin, with no service-account credentials.
 */
export async function isAdminToken(idToken: string): Promise<boolean> {
  if (!firebaseConfig) return false;
  const uid = claimedUid(idToken);
  if (!uid) return false;

  const response = await fetch(adminDocUrl(firebaseConfig.projectId, uid), {
    headers: { Authorization: `Bearer ${idToken}` },
    cache: "no-store",
  });
  return response.ok;
}

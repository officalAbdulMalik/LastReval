"use client";

import { FirebaseError } from "firebase/app";
import { onIdTokenChanged, signOut, type Auth, type User } from "firebase/auth";
import { createContext, useEffect, useState, type ReactNode } from "react";

import type { AuthState } from "@/features/auth/types";
import { getFirebase, isFirebaseConfigured } from "@/lib/firebase";

export const AuthContext = createContext<AuthState>({ status: "loading", user: null });

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : name.slice(0, 2);
  return letters.toUpperCase();
}

/**
 * Auth errors meaning the saved session can never be refreshed (revoked, account deleted or
 * disabled, or an emulator restarted without it). Firebase keeps such a user "signed in", so
 * every Firestore call would fail; signing out lets the viewer sign in again.
 */
const DEAD_SESSION_CODES: ReadonlySet<string> = new Set([
  "auth/invalid-refresh-token",
  "auth/user-token-expired",
  "auth/user-not-found",
  "auth/user-disabled",
]);

/** Signs out a restored session whose token can no longer be refreshed. */
async function dropDeadSession(user: User, auth: Auth): Promise<void> {
  try {
    await user.getIdToken();
  } catch (error) {
    // Network trouble is not a dead session: Firebase retries once the connection is back.
    if (error instanceof FirebaseError && DEAD_SESSION_CODES.has(error.code)) {
      await signOut(auth);
    }
  }
}

/** Keeps the signed-in user in context for the whole app. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    status: isFirebaseConfigured ? "loading" : "unavailable",
    user: null,
  });

  useEffect(() => {
    const firebase = getFirebase();
    if (!firebase) return;

    // Fires on sign-in, sign-out and token refresh (used after a profile update).
    return onIdTokenChanged(firebase.auth, (user) => {
      if (!user) {
        setState({ status: "signed-out", user: null });
        return;
      }
      void dropDeadSession(user, firebase.auth);
      const name = user.displayName ?? user.email ?? "Viewer";
      setState({
        status: "signed-in",
        user: {
          uid: user.uid,
          displayName: name,
          email: user.email ?? "",
          initials: initialsOf(name),
          joinedAt: user.metadata.creationTime ?? "",
        },
      });
    });
  }, []);

  return <AuthContext value={state}>{children}</AuthContext>;
}

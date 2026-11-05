"use client";

import { onAuthStateChanged } from "firebase/auth";
import { createContext, useEffect, useState, type ReactNode } from "react";

import type { AuthState } from "@/features/auth/types";
import { getFirebase, isFirebaseConfigured } from "@/lib/firebase";

export const AuthContext = createContext<AuthState>({ status: "loading", user: null });

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : name.slice(0, 2);
  return letters.toUpperCase();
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

    return onAuthStateChanged(firebase.auth, (user) => {
      if (!user) {
        setState({ status: "signed-out", user: null });
        return;
      }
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

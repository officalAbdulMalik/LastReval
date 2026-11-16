"use client";

import { createContext, useMemo, type ReactNode } from "react";

import { bunnyConfig, type BunnyConfig } from "@/lib/env";

type AdminSession = {
  /** Public Bunny settings from env; null when they aren't filled in. */
  config: BunnyConfig | null;
  /** True when the server has the Bunny keys and the public settings are filled in. */
  uploadsEnabled: boolean;
};

export const AdminSessionContext = createContext<AdminSession>({
  config: null,
  uploadsEnabled: false,
});

type AdminSessionProviderProps = {
  uploadsEnabled: boolean;
  children: ReactNode;
};

export function AdminSessionProvider({ uploadsEnabled, children }: AdminSessionProviderProps) {
  const value = useMemo(
    () => ({ config: bunnyConfig, uploadsEnabled: uploadsEnabled && bunnyConfig !== null }),
    [uploadsEnabled],
  );

  return <AdminSessionContext value={value}>{children}</AdminSessionContext>;
}

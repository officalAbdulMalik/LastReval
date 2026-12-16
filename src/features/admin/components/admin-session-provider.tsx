"use client";

import { createContext, useMemo, type ReactNode } from "react";

type AdminSession = {
  /** True when the server has the storage and encoder settings it needs for uploads. */
  uploadsEnabled: boolean;
};

export const AdminSessionContext = createContext<AdminSession>({ uploadsEnabled: false });

type AdminSessionProviderProps = {
  uploadsEnabled: boolean;
  children: ReactNode;
};

export function AdminSessionProvider({ uploadsEnabled, children }: AdminSessionProviderProps) {
  const value = useMemo(() => ({ uploadsEnabled }), [uploadsEnabled]);

  return <AdminSessionContext value={value}>{children}</AdminSessionContext>;
}

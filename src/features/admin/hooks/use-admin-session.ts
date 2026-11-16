"use client";

import { use } from "react";

import { AdminSessionContext } from "@/features/admin/components/admin-session-provider";

export function useAdminSession() {
  return use(AdminSessionContext);
}

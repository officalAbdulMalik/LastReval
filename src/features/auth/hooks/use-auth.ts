"use client";

import { use } from "react";

import { AuthContext } from "@/features/auth/components/auth-provider";

export function useAuth() {
  return use(AuthContext);
}

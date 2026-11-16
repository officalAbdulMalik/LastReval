import type { Metadata } from "next";
import { Suspense } from "react";

import { AuthGate } from "@/features/auth/components/auth-gate";
import { AuthForm } from "@/features/auth/components/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 pt-24 pb-24 md:pt-36">
      <AuthGate>
        <Suspense
          fallback={<div className="h-96 w-full max-w-md animate-pulse rounded-3xl bg-surface" />}
        >
          <AuthForm />
        </Suspense>
      </AuthGate>
    </main>
  );
}

"use client";

import { useAdminSession } from "@/features/admin/hooks/use-admin-session";

/** Explains how to turn uploads on. Shows nothing once Bunny is set up. */
export function BunnySetupNotice() {
  const { uploadsEnabled } = useAdminSession();
  if (uploadsEnabled) return null;

  return (
    <section className="rounded-3xl border border-danger/40 bg-danger/10 p-6 text-sm text-bright">
      <h2 className="mb-2 font-display text-lg font-bold">Uploads aren’t set up</h2>
      <p>
        Fill in the <code>NEXT_PUBLIC_BUNNY_*</code> values, <code>BUNNY_STREAM_API_KEY</code> and{" "}
        <code>BUNNY_STORAGE_PASSWORD</code> in <code>.env.local</code> (see{" "}
        <code>.env.example</code>), then restart the site.
      </p>
    </section>
  );
}

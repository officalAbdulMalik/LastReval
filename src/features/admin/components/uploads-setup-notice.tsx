"use client";

import { useAdminSession } from "@/features/admin/hooks/use-admin-session";

/** Explains how to turn uploads on. Shows nothing once storage and encoding are set up. */
export function UploadsSetupNotice() {
  const { uploadsEnabled } = useAdminSession();
  if (uploadsEnabled) return null;

  return (
    <section className="rounded-3xl border border-danger/40 bg-danger/10 p-6 text-sm text-bright">
      <h2 className="mb-2 font-display text-lg font-bold">Uploads aren’t set up</h2>
      <p>
        Fill in <code>MEDIA_BUCKET</code>, <code>PUBLIC_MEDIA_BUCKET</code>,{" "}
        <code>ENCODER_REGION</code>, <code>ENCODER_JOB</code>, <code>PLAYBACK_TOKEN_SECRET</code>{" "}
        and <code>FIREBASE_SERVICE_ACCOUNT_KEY</code> in <code>.env.local</code> (see{" "}
        <code>docs/VIDEO_PIPELINE.md</code>), then restart the site.
      </p>
    </section>
  );
}

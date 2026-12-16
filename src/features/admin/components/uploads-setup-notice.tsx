"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { useAdminSession } from "@/features/admin/hooks/use-admin-session";

/** Explains why videos can't be uploaded or managed yet. Shows nothing once they can. */
export function UploadsSetupNotice() {
  const { videoProblem, recheckAccess } = useAdminSession();
  const [isChecking, setIsChecking] = useState(false);
  if (videoProblem === null || videoProblem === "checking") return null;

  if (videoProblem === "not-configured") {
    return (
      <section className="rounded-3xl border border-danger/40 bg-danger/10 p-6 text-sm text-bright">
        <h2 className="mb-2 font-display text-lg font-bold">Video uploads aren’t set up</h2>
        <p>
          Set <code>NEXT_PUBLIC_STREAM_API_URL</code> in <code>.env.local</code> to the streaming
          API’s address (see <code>docs/STREAMING.md</code>), then restart the site.
        </p>
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-3 rounded-3xl border border-danger/40 bg-danger/10 p-6 text-sm text-bright">
      <h2 className="font-display text-lg font-bold">This account can’t manage videos yet</h2>
      <p>
        The streaming service only accepts uploads from accounts with its admin permission. Ask the
        streaming service’s owner to grant it to your account, then check again.
      </p>
      <Button
        variant="glass"
        size="sm"
        className="self-start"
        disabled={isChecking}
        onClick={() => {
          setIsChecking(true);
          void recheckAccess().finally(() => setIsChecking(false));
        }}
      >
        {isChecking ? "Checking…" : "Check again"}
      </Button>
    </section>
  );
}

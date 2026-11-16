"use client";

import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { ButtonLink } from "@/components/ui/button-link";
import { Icon } from "@/components/ui/icon";
import { formatAllowance } from "@/features/billing/format-allowance";
import { formatPassEnd } from "@/features/billing/format-pass-end";
import { ROUTES } from "@/lib/constants";
import { freePreviewSeconds } from "@/lib/env";

type PreviewEndedDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  /** When the free minutes come back. */
  refillsAt: Date | null;
};

/** Stops playback once the free preview is used up and points the viewer to the passes. */
export function PreviewEndedDialog({ open, onClose, title, refillsAt }: PreviewEndedDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="preview-ended-heading"
      aria-describedby="preview-ended-description"
      className="m-auto bg-transparent p-0 text-foreground backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      <div className="flex w-96 max-w-full flex-col items-center gap-5 rounded-3xl border border-line bg-surface p-6 text-center shadow-2xl shadow-black/60 sm:p-8">
        <span className="flex size-14 items-center justify-center rounded-full bg-accent/15 text-accent">
          <Icon name="clock" className="size-7" />
        </span>
        <div className="flex flex-col gap-2">
          <p className="text-xs font-bold tracking-widest text-accent uppercase">
            Free preview used up
          </p>
          <h2 id="preview-ended-heading" className="font-display text-2xl font-extrabold">
            Get a pass to keep watching
          </h2>
          <p id="preview-ended-description" className="text-soft">
            You’ve used your {formatAllowance(freePreviewSeconds)} for today. Get a pass to watch
            the rest of {title} and every other film and episode.
          </p>
          {refillsAt ? (
            <p className="text-sm text-muted">
              Your free minutes refill {formatPassEnd(refillsAt)}.
            </p>
          ) : null}
        </div>
        <div className="flex w-full flex-col gap-2">
          <ButtonLink href={ROUTES.plans} className="w-full">
            See passes
          </ButtonLink>
          <Button variant="glass" onClick={() => dialogRef.current?.close()} className="w-full">
            Not now
          </Button>
        </div>
      </div>
    </dialog>
  );
}

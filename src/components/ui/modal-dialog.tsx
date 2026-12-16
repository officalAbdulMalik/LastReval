"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

type ModalDialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  className?: string;
};

/** A native modal dialog: traps focus, closes on Escape, the close button or the backdrop. */
export function ModalDialog({ open, onClose, title, children, className }: ModalDialogProps) {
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
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current?.close();
      }}
      aria-label={title}
      className="m-auto bg-transparent p-0 text-foreground backdrop:bg-black/75 backdrop:backdrop-blur-sm"
    >
      <div
        className={cn(
          "flex w-xl max-w-full flex-col gap-5 rounded-3xl border border-line bg-surface p-5 shadow-2xl shadow-black/60 sm:p-6",
          className,
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-xl font-extrabold">{title}</h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialogRef.current?.close()}
            className="flex size-9 shrink-0 items-center justify-center rounded-full hover:bg-foreground/10 focus-visible:outline-2 focus-visible:outline-accent"
          >
            <Icon name="plus" className="size-5 rotate-45" />
          </button>
        </div>
        {open ? children : null}
      </div>
    </dialog>
  );
}

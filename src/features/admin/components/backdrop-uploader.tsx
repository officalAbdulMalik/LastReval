"use client";

import Image from "next/image";
import { useId, useState, type ChangeEvent } from "react";

import { uploadBackdropAction } from "@/features/admin/actions/media.actions";
import { useAdminSession } from "@/features/admin/hooks/use-admin-session";
import { IMAGE_EXTENSIONS, MAX_IMAGE_BYTES } from "@/features/admin/schemas/media-upload.schema";
import { getIdToken } from "@/features/auth/services/auth.client";

const ACCEPTED = Object.keys(IMAGE_EXTENSIONS).join(",");

type BackdropUploaderProps = {
  showId: string;
  url: string | null | undefined;
  onUploaded: (url: string) => Promise<void>;
};

/** Uploads the title’s background image to public storage and saves its URL. */
export function BackdropUploader({ showId, url, onUploaded }: BackdropUploaderProps) {
  const inputId = useId();
  const { imageUploadsEnabled: uploadsEnabled } = useAdminSession();
  const [status, setStatus] = useState<"idle" | "uploading" | { error: string }>("idle");

  const onPick = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !uploadsEnabled) return;
    if (file.size > MAX_IMAGE_BYTES) {
      setStatus({ error: "Choose an image under 5 MB." });
      return;
    }
    setStatus("uploading");
    try {
      const form = new FormData();
      form.set("idToken", await getIdToken());
      form.set("showId", showId);
      form.set("file", file);
      const result = await uploadBackdropAction(form);
      if (!result.ok) {
        setStatus({ error: result.error });
        return;
      }
      await onUploaded(result.data);
      setStatus("idle");
    } catch {
      setStatus({ error: "Upload failed. Try again." });
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-semibold text-bright">Background image</p>
      <div className="relative aspect-video w-full max-w-md overflow-hidden rounded-2xl border border-line bg-surface">
        {url ? (
          <Image src={url} alt="Current background" fill sizes="448px" className="object-cover" />
        ) : (
          <p className="flex h-full items-center justify-center text-sm text-muted">
            Using the drawn artwork
          </p>
        )}
      </div>
      <input
        id={inputId}
        type="file"
        accept={ACCEPTED}
        className="sr-only"
        onChange={(event) => void onPick(event)}
        disabled={!uploadsEnabled || status === "uploading"}
      />
      <label
        htmlFor={inputId}
        aria-disabled={!uploadsEnabled || status === "uploading"}
        className="inline-flex h-9 w-fit cursor-pointer items-center rounded-full border border-line-strong px-4 text-sm font-bold transition-colors focus-within:outline-2 focus-within:outline-accent hover:bg-foreground/10 aria-disabled:cursor-not-allowed aria-disabled:opacity-50"
      >
        {status === "uploading" ? "Uploading…" : url ? "Replace image" : "Upload image"}
      </label>
      <p className="text-xs text-muted">Wide 16:9 JPG, PNG or WebP, up to 5 MB.</p>
      {typeof status === "object" ? (
        <p role="alert" className="text-xs text-danger">
          {status.error}
        </p>
      ) : null}
    </div>
  );
}

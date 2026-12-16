"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import { UploadsSetupNotice } from "@/features/admin/components/uploads-setup-notice";
import { VideoUploader } from "@/features/admin/components/video-uploader";
import { useAdminSubscription } from "@/features/admin/hooks/use-admin-subscription";
import {
  deleteShort,
  saveShort,
  setPublished,
  subscribeToAdminShorts,
  subscribeToAdminShows,
  type AdminShort,
  type AdminShow,
} from "@/features/admin/services/admin-catalog.client";
import { ROUTES } from "@/lib/constants";

const MAX_CAPTION = 200;

/** Vertical clips for the Shorts feed, each linked to the title it promotes. */
export function ShortsManager() {
  const shorts = useAdminSubscription<AdminShort[]>("shorts", (onChange, onError) =>
    subscribeToAdminShorts(onChange, onError),
  );
  const shows = useAdminSubscription<AdminShow[]>("shows", (onChange, onError) =>
    subscribeToAdminShows(onChange, onError),
  );

  if (shorts.status === "error" || shows.status === "error") {
    return (
      <p role="alert" className="text-danger">
        Couldn’t load Shorts. Reload the page.
      </p>
    );
  }
  if (shorts.status === "loading" || shows.status === "loading") {
    return <p className="text-soft">Loading Shorts…</p>;
  }

  const titleOf = (showId: string) =>
    shows.data.find((show) => show.id === showId)?.doc.title ?? "Unknown title";
  const nextOrder = (shorts.data.at(-1)?.doc.order ?? 0) + 1;

  return (
    <div className="flex flex-col gap-8">
      <header>
        <Link href={ROUTES.admin} className="text-sm font-semibold text-accent hover:underline">
          ← All titles
        </Link>
        <h1 className="font-display text-4xl font-extrabold tracking-tight">Shorts</h1>
        <p className="text-soft">
          Upload vertical (9:16) clips. Viewers see published ones in order.
        </p>
      </header>
      <UploadsSetupNotice />
      <ol className="flex flex-col gap-3">
        {shorts.data.map((short) => (
          <ShortRow key={short.id} short={short} showTitle={titleOf(short.doc.showId)} />
        ))}
      </ol>
      <AddShortForm shows={shows.data} nextOrder={nextOrder} />
    </div>
  );
}

function ShortRow({ short, showTitle }: { short: AdminShort; showTitle: string }) {
  const { id, doc } = short;
  const [failed, setFailed] = useState(false);
  const target = { kind: "short", shortId: id } as const;
  const run = (action: () => Promise<void>) => {
    setFailed(false);
    action().catch(() => setFailed(true));
  };

  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5 md:flex-row md:justify-between">
      <div className="min-w-0">
        <p className="text-xs font-bold tracking-widest text-accent uppercase">{showTitle}</p>
        <p className="font-semibold">{doc.caption}</p>
        <p className="text-xs text-muted">{doc.published ? "Published" : "Draft"}</p>
        {failed ? (
          <p role="alert" className="text-xs text-danger">
            That didn’t save. Try again.
          </p>
        ) : null}
      </div>
      <div className="flex flex-col gap-3 md:items-end">
        <VideoUploader
          target={target}
          metadata={{
            title: `Short · ${showTitle} · ${doc.caption}`,
            // Shorts are teasers: free for everyone.
            type: "teaser",
            isFree: true,
          }}
          video={doc.video}
        />
        <div className="flex gap-2">
          <Button
            size="sm"
            variant={doc.published ? "glass" : "accent"}
            disabled={!doc.published && doc.video?.status !== "ready"}
            onClick={() => run(() => setPublished(target, !doc.published))}
          >
            {doc.published ? "Unpublish" : "Publish"}
          </Button>
          <Button
            size="sm"
            variant="danger"
            onClick={() => window.confirm("Delete this Short?") && run(() => deleteShort(id))}
          >
            Delete
          </Button>
        </div>
      </div>
    </li>
  );
}

function AddShortForm({ shows, nextOrder }: { shows: AdminShow[]; nextOrder: number }) {
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const showId = String(form.get("showId") ?? "");
    const caption = String(form.get("caption") ?? "").trim();
    if (!showId || !caption || caption.length > MAX_CAPTION) {
      setError("Pick a title and write a caption (up to 200 characters).");
      return;
    }
    setError(null);
    try {
      const id = `${showId}-${Date.now().toString(36)}`;
      await saveShort(id, { showId, caption, order: nextOrder, video: null, published: false });
      formElement.reset();
    } catch {
      setError("Couldn’t add the Short. Try again.");
    }
  };

  return (
    <form
      onSubmit={(event) => void onSubmit(event)}
      noValidate
      className="grid gap-4 rounded-2xl border border-dashed border-line-strong p-5 sm:grid-cols-2"
    >
      <SelectField
        label="Promotes"
        name="showId"
        options={shows.map((show) => ({ value: show.id, label: show.doc.title }))}
      />
      <TextField label="Caption" name="caption" error={error ?? undefined} />
      <Button type="submit" size="sm" className="w-fit">
        Add Short
      </Button>
    </form>
  );
}

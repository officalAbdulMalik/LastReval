"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { ButtonLink } from "@/components/ui/button-link";
import { BackdropUploader } from "@/features/admin/components/backdrop-uploader";
import { UploadsSetupNotice } from "@/features/admin/components/uploads-setup-notice";
import { EpisodeManager } from "@/features/admin/components/episode-manager";
import { NotifyCallout } from "@/features/admin/components/notify-callout";
import { TitleForm } from "@/features/admin/components/title-form";
import { VideoUploader } from "@/features/admin/components/video-uploader";
import { useAdminSubscription } from "@/features/admin/hooks/use-admin-subscription";
import {
  deleteShow,
  saveShow,
  setShowPublished,
  subscribeToAdminShow,
} from "@/features/admin/services/admin-catalog.client";
import { showFromForm } from "@/features/admin/services/title-form";
import type { ShowDoc } from "@/features/catalog/schemas/catalog.schema";
import { ROUTES } from "@/lib/constants";

/** Everything about one title: details, background image, and its video or episodes. */
export function TitleEditor({ showId }: { showId: string }) {
  const router = useRouter();
  const [actionFailed, setActionFailed] = useState(false);
  const show = useAdminSubscription<ShowDoc | null>(`show:${showId}`, (onChange, onError) =>
    subscribeToAdminShow(showId, onChange, onError),
  );

  if (show.status === "loading") return <p className="text-soft">Loading…</p>;
  if (show.status === "error" || !show.data) {
    return (
      <EmptyState
        icon="film"
        title="Title not found"
        description="It may have been deleted."
        action={<ButtonLink href={ROUTES.admin}>All titles</ButtonLink>}
      />
    );
  }

  const doc = show.data;
  const isFilm = doc.format === "film";
  const canPublish = !isFilm || doc.video?.status === "ready";

  const run = (action: () => Promise<void>) => {
    setActionFailed(false);
    action().catch(() => setActionFailed(true));
  };

  const onDelete = () => {
    if (!window.confirm(`Delete “${doc.title}” and all its episodes? Video files stay in storage.`))
      return;
    run(async () => {
      await deleteShow(showId);
      router.replace(ROUTES.admin);
    });
  };

  return (
    <div className="flex flex-col gap-10">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href={ROUTES.admin} className="text-sm font-semibold text-accent hover:underline">
            ← All titles
          </Link>
          <h1 className="font-display text-4xl font-extrabold tracking-tight">{doc.title}</h1>
          <p className="text-soft">
            {isFilm ? "Film" : "Series"} ·{" "}
            {doc.published ? "Published — visible to viewers" : "Draft — hidden from viewers"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {doc.published ? (
            <ButtonLink href={`${ROUTES.title}/${showId}`} variant="glass">
              View on site
            </ButtonLink>
          ) : null}
          <Button
            variant={doc.published ? "glass" : "accent"}
            disabled={!doc.published && !canPublish}
            onClick={() => run(() => setShowPublished(showId, !doc.published))}
          >
            {doc.published ? "Unpublish" : "Publish title"}
          </Button>
          <Button variant="danger" onClick={onDelete}>
            Delete
          </Button>
        </div>
      </header>
      {actionFailed ? (
        <p role="alert" className="rounded-xl bg-danger/15 px-4 py-3 text-sm text-danger">
          That didn’t work. Check your connection and try again.
        </p>
      ) : null}
      <UploadsSetupNotice />
      {isFilm && !canPublish ? (
        <p className="text-sm text-soft">
          Upload the film and wait for it to finish encoding to publish.
        </p>
      ) : null}

      <div className="grid gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <TitleForm
          initial={doc}
          submitLabel="Save details"
          onSubmit={(values) => saveShow(showId, showFromForm(values, doc))}
        />
        <div className="flex flex-col gap-8">
          <BackdropUploader
            showId={showId}
            url={doc.backdropUrl}
            onUploaded={(url) => saveShow(showId, { ...doc, backdropUrl: url })}
          />
          {isFilm ? (
            <div className="flex flex-col gap-3">
              <p className="text-sm font-semibold text-bright">Film video</p>
              <VideoUploader
                target={{ kind: "film", showId }}
                metadata={{ title: doc.title, description: doc.synopsis, type: "film" }}
                video={doc.video}
              />
              <NotifyCallout showId={showId} />
            </div>
          ) : null}
        </div>
      </div>

      {isFilm ? null : (
        <EpisodeManager showId={showId} showTitle={doc.title} episodeCount={doc.episodeCount} />
      )}
    </div>
  );
}

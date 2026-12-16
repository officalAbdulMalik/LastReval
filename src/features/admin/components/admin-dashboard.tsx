"use client";

import Link from "next/link";

import { ButtonLink } from "@/components/ui/button-link";
import { EmptyState } from "@/components/ui/empty-state";
import { UploadsSetupNotice } from "@/features/admin/components/uploads-setup-notice";
import { useAdminSubscription } from "@/features/admin/hooks/use-admin-subscription";
import {
  subscribeToAdminShows,
  type AdminShow,
} from "@/features/admin/services/admin-catalog.client";
import { ROUTES } from "@/lib/constants";

/** All titles, drafts included, with shortcuts to add a title or manage Shorts. */
export function AdminDashboard() {
  const shows = useAdminSubscription<AdminShow[]>("shows", (onChange, onError) =>
    subscribeToAdminShows(onChange, onError),
  );

  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-bold tracking-widest text-accent uppercase">Admin</p>
          <h1 className="font-display text-4xl font-extrabold tracking-tight">Titles</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <ButtonLink href={ROUTES.adminVideos} variant="glass">
            Videos
          </ButtonLink>
          <ButtonLink href={ROUTES.adminShorts} variant="glass">
            Shorts
          </ButtonLink>
          <ButtonLink href={ROUTES.adminNewTitle}>New title</ButtonLink>
        </div>
      </header>

      <UploadsSetupNotice />

      {shows.status === "loading" ? <p className="text-soft">Loading titles…</p> : null}
      {shows.status === "error" ? (
        <p role="alert" className="text-danger">
          Couldn’t load titles. Reload the page.
        </p>
      ) : null}
      {shows.status === "ready" && shows.data.length === 0 ? <NoTitles /> : null}
      {shows.status === "ready" && shows.data.length > 0 ? <TitleList shows={shows.data} /> : null}
    </div>
  );
}

function TitleList({ shows }: { shows: AdminShow[] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {shows.map(({ id, doc }) => (
        <li key={id}>
          <Link
            href={`${ROUTES.adminTitle}/${id}`}
            className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-5 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span className="min-w-0">
              <span className="block truncate font-semibold">{doc.title}</span>
              <span className="text-sm text-soft">
                {doc.format === "series"
                  ? `Series · ${doc.episodeCount} published episodes`
                  : "Film"}
              </span>
            </span>
            <span
              className={
                doc.published
                  ? "rounded-full bg-accent/15 px-2.5 py-1 text-xs font-bold text-accent"
                  : "rounded-full bg-foreground/10 px-2.5 py-1 text-xs font-bold text-soft"
              }
            >
              {doc.published ? "Published" : "Draft"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function NoTitles() {
  return (
    <EmptyState
      icon="film"
      title="No titles yet"
      description="Add your first film or series. Viewers see it once you publish it."
      action={<ButtonLink href={ROUTES.adminNewTitle}>New title</ButtonLink>}
    />
  );
}

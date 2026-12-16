"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import { SelectField } from "@/components/ui/select-field";
import { UploadsSetupNotice } from "@/features/admin/components/uploads-setup-notice";
import { VideoRow } from "@/features/admin/components/video-row";
import { VideoUploadForm, type TitleOption } from "@/features/admin/components/video-upload-form";
import { useAdminSession } from "@/features/admin/hooks/use-admin-session";
import { useAdminSubscription } from "@/features/admin/hooks/use-admin-subscription";
import {
  subscribeToAdminShows,
  type AdminShow,
} from "@/features/admin/services/admin-catalog.client";
import {
  STREAM_VIDEO_STATUSES,
  STREAM_VIDEO_TYPES,
} from "@/features/streaming/schemas/stream-api.schema";
import {
  getAdminVideo,
  listAdminVideos,
  StreamApiError,
} from "@/features/streaming/services/stream-api.client";
import type {
  AdminVideoFilters,
  StreamVideo,
  StreamVideoStatus,
  StreamVideoType,
} from "@/features/streaming/types";

/** How often rows still uploading or processing are refreshed. */
const REFRESH_MS = 5000;
const FIRST_INDEX_HINT =
  "The streaming service may still be preparing its index. Try again in a minute or two.";

type ListState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; videos: StreamVideo[]; nextCursor: string | null; loadingMore: boolean };

const isActive = (video: StreamVideo) =>
  video.status === "uploading" || video.status === "processing";

function errorMessage(error: unknown): string {
  if (error instanceof StreamApiError && error.status === 500) {
    return `${error.message}. ${FIRST_INDEX_HINT}`;
  }
  return error instanceof Error ? error.message : "Couldn’t load videos.";
}

function toStatus(value: string): StreamVideoStatus | undefined {
  return STREAM_VIDEO_STATUSES.find((status) => status === value);
}

function toType(value: string): StreamVideoType | undefined {
  return STREAM_VIDEO_TYPES.find((type) => type === value);
}

/** Every video on the streaming API, including ones still processing or failed. */
export function VideoLibrary() {
  const { uploadsEnabled } = useAdminSession();
  const shows = useAdminSubscription<AdminShow[]>("shows", (onChange, onError) =>
    subscribeToAdminShows(onChange, onError),
  );
  const titles = useMemo<TitleOption[]>(
    () =>
      shows.status === "ready"
        ? shows.data.map((show) => ({
            id: show.id,
            title: show.doc.title,
            format: show.doc.format,
            published: show.doc.published,
          }))
        : [],
    [shows],
  );
  const series = useMemo(() => titles.filter((item) => item.format === "series"), [titles]);
  const seriesTitles = useMemo(
    () => new Map(series.map((item) => [item.id, item.title])),
    [series],
  );

  const [filters, setFilters] = useState<AdminVideoFilters>({});
  const [list, setList] = useState<ListState>({ status: "loading" });
  const [reloadKey, setReloadKey] = useState(0);
  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    if (!uploadsEnabled) return;
    let cancelled = false;
    listAdminVideos(filters).then(
      (page) => !cancelled && setList({ status: "ready", ...page, loadingMore: false }),
      (error: unknown) => !cancelled && setList({ status: "error", message: errorMessage(error) }),
    );
    return () => {
      cancelled = true;
    };
  }, [filters, reloadKey, uploadsEnabled]);

  const replaceRow = useCallback(
    (fresh: StreamVideo) =>
      setList((current) =>
        current.status === "ready"
          ? { ...current, videos: current.videos.map((v) => (v.id === fresh.id ? fresh : v)) }
          : current,
      ),
    [],
  );

  // Keep rows that are still uploading or processing up to date.
  const activeIds =
    list.status === "ready" ? list.videos.filter(isActive).map((video) => video.id) : [];
  const activeKey = activeIds.join(",");
  useEffect(() => {
    if (!activeKey) return;
    const timer = window.setInterval(() => {
      for (const id of activeKey.split(",")) {
        getAdminVideo(id).then(
          (fresh) => replaceRow(fresh),
          () => undefined,
        );
      }
    }, REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [activeKey, replaceRow]);

  const removeRow = (videoId: string) =>
    setList((current) =>
      current.status === "ready"
        ? { ...current, videos: current.videos.filter((video) => video.id !== videoId) }
        : current,
    );

  const loadMore = () => {
    if (list.status !== "ready" || !list.nextCursor) return;
    setList({ ...list, loadingMore: true });
    listAdminVideos({ ...filters, cursor: list.nextCursor }).then(
      (page) =>
        setList((current) =>
          current.status === "ready"
            ? {
                status: "ready",
                videos: [...current.videos, ...page.videos],
                nextCursor: page.nextCursor,
                loadingMore: false,
              }
            : current,
        ),
      (error: unknown) => setList({ status: "error", message: errorMessage(error) }),
    );
  };

  const setFilter = (next: AdminVideoFilters) => {
    setList({ status: "loading" });
    setFilters(next);
  };

  return (
    <div className="flex flex-col gap-8">
      <header>
        <p className="text-sm font-bold tracking-widest text-accent uppercase">Admin</p>
        <h1 className="font-display text-4xl font-extrabold tracking-tight">Videos</h1>
        <p className="mt-2 text-soft">
          Everything on the streaming service. Attach a ready video to a film, episode or Short from
          its title page.
        </p>
      </header>

      <UploadsSetupNotice />

      {uploadsEnabled ? (
        <>
          <VideoUploadForm titles={titles} onChanged={reload} />

          <section aria-labelledby="library-heading" className="flex flex-col gap-4">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="library-heading" className="font-display text-2xl font-bold">
                Library
              </h2>
              <div className="grid w-full grid-cols-1 gap-3 sm:w-auto sm:grid-cols-3">
                <SelectField
                  label="Status"
                  value={filters.status ?? ""}
                  onChange={(event) =>
                    setFilter({ ...filters, status: toStatus(event.target.value) })
                  }
                  options={[
                    { value: "", label: "All statuses" },
                    ...STREAM_VIDEO_STATUSES.map((status) => ({ value: status, label: status })),
                  ]}
                />
                <SelectField
                  label="Type"
                  value={filters.type ?? ""}
                  onChange={(event) => setFilter({ ...filters, type: toType(event.target.value) })}
                  options={[
                    { value: "", label: "All types" },
                    ...STREAM_VIDEO_TYPES.map((type) => ({ value: type, label: type })),
                  ]}
                />
                <SelectField
                  label="Series"
                  value={filters.seriesId ?? ""}
                  onChange={(event) =>
                    setFilter({ ...filters, seriesId: event.target.value || undefined })
                  }
                  options={[
                    { value: "", label: "All series" },
                    ...series.map((item) => ({ value: item.id, label: item.title })),
                  ]}
                />
              </div>
            </div>

            {list.status === "loading" ? <p className="text-soft">Loading videos…</p> : null}
            {list.status === "error" ? (
              <div className="flex flex-wrap items-center gap-3">
                <p role="alert" className="text-danger">
                  {list.message}
                </p>
                <Button variant="glass" size="sm" onClick={reload}>
                  Try again
                </Button>
              </div>
            ) : null}
            {list.status === "ready" && list.videos.length === 0 ? (
              <p className="rounded-2xl border border-dashed border-line-strong p-8 text-center text-soft">
                No videos match. Upload one above.
              </p>
            ) : null}
            {list.status === "ready" && list.videos.length > 0 ? (
              <ul className="flex flex-col gap-3">
                {list.videos.map((video) => (
                  <VideoRow
                    key={video.id}
                    video={video}
                    seriesTitle={video.seriesId ? seriesTitles.get(video.seriesId) : undefined}
                    onChanged={replaceRow}
                    onDeleted={removeRow}
                  />
                ))}
              </ul>
            ) : null}
            {list.status === "ready" && list.nextCursor ? (
              <Button
                variant="glass"
                className="self-center"
                disabled={list.loadingMore}
                onClick={loadMore}
              >
                {list.loadingMore ? "Loading…" : "Load more"}
              </Button>
            ) : null}
          </section>
        </>
      ) : null}
    </div>
  );
}

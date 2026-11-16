"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { Icon } from "@/components/ui/icon";
import { ShortActions } from "@/features/catalog/components/short-actions";
import { ShortVideo } from "@/features/catalog/components/short-video";
import { cn } from "@/lib/utils";

export type ShortItem = {
  id: string;
  title: string;
  caption: string;
  showId: string;
  creator: { name: string; initials: string };
  videoUrl: string;
  watchHref: string;
  scene: ReactNode;
};

const VISIBLE_RATIO = 0.6;

type ShortsFeedProps = {
  shorts: ShortItem[];
};

/** Full-height vertical feed; the short in view animates, one snaps in at a time. */
export function ShortsFeed({ shorts }: ShortsFeedProps) {
  const itemRefs = useRef<(HTMLElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  // One sound setting for the whole feed: clips start muted (browsers block autoplay with sound).
  const [isMuted, setIsMuted] = useState(true);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveIndex(Number(entry.target.getAttribute("data-index")));
        }
      },
      { threshold: VISIBLE_RATIO },
    );
    itemRefs.current.forEach((node) => node && observer.observe(node));
    return () => observer.disconnect();
  }, []);

  const goTo = (index: number) =>
    itemRefs.current[index]?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="relative">
      <div className="scrollbar-none h-dvh snap-y snap-mandatory overflow-y-auto">
        {shorts.map((short, index) => (
          <section
            key={short.id}
            ref={(node) => {
              itemRefs.current[index] = node;
            }}
            data-index={index}
            aria-label={`${short.title}: ${short.caption}`}
            className="flex h-dvh snap-start snap-always items-center justify-center gap-5 px-3 pt-20 pb-tabbar sm:px-4 md:pt-36 md:pb-6 lg:pt-28"
          >
            <div
              data-playing={index === activeIndex ? "" : undefined}
              className="relative isolate aspect-9/16 h-full max-w-full overflow-hidden rounded-3xl bg-surface ring-1 ring-foreground/10"
            >
              <div className="absolute inset-0 -z-20">{short.scene}</div>
              <ShortVideo
                src={short.videoUrl}
                isActive={index === activeIndex}
                isMuted={isMuted}
                onToggleMute={() => setIsMuted((muted) => !muted)}
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-linear-to-b from-transparent from-50% to-black/90"
              />
              <div className="absolute inset-x-4 bottom-4 flex flex-col gap-2.5">
                <span className="flex items-center gap-2 text-sm font-bold">
                  <span className="flex size-8 items-center justify-center rounded-full bg-avatar text-xs">
                    {short.creator.initials}
                  </span>
                  {short.creator.name}
                </span>
                <p className="font-semibold">{short.caption}</p>
                <Link
                  href={short.watchHref}
                  className="flex w-fit items-center gap-2 rounded-full bg-accent px-4 py-2 text-sm font-extrabold text-accent-foreground transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <Icon name="play" className="size-4" />
                  Watch {short.title}
                </Link>
              </div>
              <div className="absolute right-3 bottom-36 sm:hidden">
                <ShortActions
                  shortId={short.id}
                  showId={short.showId}
                  title={short.title}
                  watchHref={short.watchHref}
                />
              </div>
            </div>
            <div className="hidden self-end pb-4 sm:block">
              <ShortActions
                shortId={short.id}
                showId={short.showId}
                title={short.title}
                watchHref={short.watchHref}
              />
            </div>
          </section>
        ))}
      </div>

      <div className="absolute top-1/2 right-6 hidden -translate-y-1/2 flex-col gap-3 lg:flex">
        {[
          { label: "Previous short", icon: "chevron-up" as const, target: activeIndex - 1 },
          { label: "Next short", icon: "chevron-down" as const, target: activeIndex + 1 },
        ].map((control) => (
          <button
            key={control.label}
            type="button"
            aria-label={control.label}
            disabled={control.target < 0 || control.target >= shorts.length}
            onClick={() => goTo(control.target)}
            className={cn(
              "flex size-12 items-center justify-center rounded-full border border-line bg-surface transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-accent",
              "disabled:pointer-events-none disabled:opacity-30",
            )}
          >
            <Icon name={control.icon} className="size-5" />
          </button>
        ))}
      </div>
    </div>
  );
}

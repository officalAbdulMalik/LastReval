"use client";

import { useState, type ReactNode } from "react";

import { Icon } from "@/components/ui/icon";
import { cn } from "@/lib/utils";

export type HeroSlide = {
  id: string;
  title: string;
  background: ReactNode;
  content: ReactNode;
};

type HeroCarouselProps = {
  slides: HeroSlide[];
};

/**
 * Auto-rotating hero. Each slide's progress bar is a CSS animation; when it ends the next
 * slide starts, so pausing (hover or the pause button) simply pauses that animation.
 * With reduced motion the bars don't animate, so slides only change on click.
 */
export function HeroCarousel({ slides }: HeroCarouselProps) {
  const [active, setActive] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isPausedByUser, setIsPausedByUser] = useState(false);

  const current = slides[active];
  if (!current) return null;

  const isPaused = isHovered || isPausedByUser;
  const showNext = () => setActive((index) => (index + 1) % slides.length);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured shows"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative isolate flex min-h-180 flex-col justify-end overflow-hidden pt-40 md:min-h-200 lg:pt-32"
    >
      {slides.map((slide, index) => {
        const isActive = index === active;
        return (
          <div
            key={slide.id}
            aria-hidden={!isActive}
            data-playing={isActive && !isPaused ? "" : undefined}
            className={cn(
              "absolute inset-0 -z-10 transition-opacity duration-1000",
              isActive ? "opacity-100" : "opacity-0",
            )}
          >
            <div className={cn("absolute inset-0", isActive && "motion-safe:animate-ken-burns")}>
              {slide.background}
            </div>
          </div>
        );
      })}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-linear-to-r from-background via-background/75 via-35% to-transparent to-70%"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 -z-10 h-72 bg-linear-to-b from-transparent to-background"
      />

      <div
        key={current.id}
        aria-live={isPaused ? "polite" : "off"}
        className="motion-safe:animate-fade-up"
      >
        {current.content}
      </div>

      <div className="flex items-center gap-2 px-4 pt-8 pb-14 sm:px-8 lg:px-14">
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            onClick={() => setActive(index)}
            aria-label={`Show ${slide.title}`}
            aria-current={index === active}
            className="group flex h-11 w-12 items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-20"
          >
            <span className="relative block h-1 w-full overflow-hidden rounded-full bg-foreground/25 transition-colors group-hover:bg-foreground/45">
              {index === active ? (
                <span
                  key={`${slide.id}-progress`}
                  onAnimationEnd={showNext}
                  className={cn(
                    "absolute inset-0 origin-left bg-accent motion-safe:animate-progress",
                    isPaused && "animation-paused",
                  )}
                />
              ) : null}
            </span>
          </button>
        ))}
        <button
          type="button"
          onClick={() => setIsPausedByUser((paused) => !paused)}
          aria-label={isPausedByUser ? "Play slideshow" : "Pause slideshow"}
          className="ml-2 flex size-11 items-center justify-center rounded-full border border-foreground/15 bg-foreground/8 backdrop-blur-md transition-colors hover:bg-foreground/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Icon name={isPausedByUser ? "play" : "pause"} className="size-4" />
        </button>
      </div>
    </section>
  );
}

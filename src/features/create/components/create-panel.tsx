import Link from "next/link";

import { Icon } from "@/components/ui/icon";
import type { CreationKind } from "@/features/create/types";
import { ROUTES } from "@/lib/constants";

type CreatePanelProps = {
  kinds: readonly CreationKind[];
};

export function CreatePanel({ kinds }: CreatePanelProps) {
  return (
    <section
      id="create"
      aria-labelledby="create-heading"
      className="relative scroll-mt-8 overflow-hidden rounded-4xl border border-line bg-surface p-6 sm:p-11"
    >
      <div
        aria-hidden="true"
        className="absolute -top-40 -right-30 size-130 rounded-full bg-radial from-accent/18 to-transparent to-65%"
      />

      <div className="relative mb-8 flex flex-wrap items-end justify-between gap-8">
        <div className="flex-1 basis-88">
          <p className="mb-3 flex items-center gap-2 text-sm font-bold tracking-widest text-accent uppercase">
            <Icon name="sparkle" className="size-4" />
            Create with AI
          </p>
          <h2
            id="create-heading"
            className="font-display text-4xl leading-tight font-extrabold tracking-tight sm:text-5xl"
          >
            What are we making today?
          </h2>
        </div>

        <form
          action={ROUTES.create}
          className="flex w-full max-w-2xl flex-1 basis-112 items-center gap-2.5 rounded-full border border-line-strong bg-background py-1.5 pr-1.5 pl-6 focus-within:border-accent"
        >
          <label htmlFor="story-idea" className="sr-only">
            Your story idea
          </label>
          <input
            id="story-idea"
            name="idea"
            type="text"
            required
            placeholder="A retired robot chef enters a cooking contest…"
            className="h-12 min-w-0 flex-1 bg-transparent font-medium text-foreground placeholder:text-muted focus:outline-none"
          />
          <button
            type="submit"
            className="h-12 shrink-0 rounded-full bg-accent px-5 font-extrabold whitespace-nowrap text-accent-foreground transition-colors hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Make it
          </button>
        </form>
      </div>

      <ul className="relative grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
        {kinds.map((kind) => (
          <li key={kind.id}>
            <Link
              href={`${ROUTES.create}?kind=${kind.id}`}
              className="flex h-full flex-col gap-4.5 rounded-2xl border border-line bg-raised p-5 transition hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent motion-safe:hover:-translate-y-1"
            >
              <Icon name={kind.icon} className="size-6.5" />
              <span className="flex flex-col gap-1">
                <span className="font-bold">{kind.label}</span>
                <span className="text-sm text-soft">{kind.description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

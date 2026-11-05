import { ButtonLink } from "@/components/ui/button-link";
import { Icon } from "@/components/ui/icon";
import { ROUTES } from "@/lib/constants";

export function StudioPromo() {
  return (
    <section
      id="studio"
      aria-labelledby="studio-heading"
      className="flex scroll-mt-8 flex-wrap items-center justify-between gap-7 rounded-4xl bg-accent p-8 text-accent-foreground sm:p-12"
    >
      <div className="flex-1 basis-104">
        <h2
          id="studio-heading"
          className="mb-3 font-display text-4xl leading-none font-extrabold tracking-tight sm:text-5xl"
        >
          Make a series.
          <br />
          Keep 70%.
        </h2>
        <p className="max-w-lg text-lg leading-relaxed font-medium">
          Publish to your channel, choose how many episodes are free, and earn each time a viewer
          unlocks the next one.
        </p>
      </div>
      <ButtonLink href={ROUTES.studio} size="lg" variant="dark">
        Open your studio
        <Icon name="arrow-right" className="size-4.5" />
      </ButtonLink>
    </section>
  );
}

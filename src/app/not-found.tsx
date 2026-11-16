import { ButtonLink } from "@/components/ui/button-link";
import { ROUTES } from "@/lib/constants";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-4 pt-24 pb-24 text-center md:pt-36">
      <p className="text-sm font-bold tracking-widest text-accent uppercase">404</p>
      <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
        This page isn’t ready yet
      </h1>
      <p className="max-w-md text-lg text-bright">
        We’re still building it. Head back home to keep watching.
      </p>
      <ButtonLink href={ROUTES.home} size="lg">
        Back to home
      </ButtonLink>
    </main>
  );
}

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type PageContainerProps = {
  children: ReactNode;
  /** Small accent label above the title. */
  eyebrow?: string;
  title?: string;
  description?: string;
  className?: string;
};

/** Standard page body: clears the floating header and centres content. */
export function PageContainer({
  children,
  eyebrow,
  title,
  description,
  className,
}: PageContainerProps) {
  return (
    <main
      className={cn(
        "mx-auto flex w-full max-w-360 flex-1 flex-col gap-12 px-4 pt-24 pb-24 sm:px-8 md:pt-36 lg:px-14",
        className,
      )}
    >
      {title ? (
        <header className="flex max-w-3xl flex-col gap-3">
          {eyebrow ? (
            <p className="text-sm font-bold tracking-widest text-accent uppercase">{eyebrow}</p>
          ) : null}
          <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
            {title}
          </h1>
          {description ? <p className="text-lg text-bright">{description}</p> : null}
        </header>
      ) : null}
      {children}
    </main>
  );
}

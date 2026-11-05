import Link from "next/link";

type SectionHeaderProps = {
  id: string;
  title: string;
  linkLabel: string;
  linkHref: string;
};

export function SectionHeader({ id, title, linkLabel, linkHref }: SectionHeaderProps) {
  return (
    <div className="mb-5 flex items-baseline justify-between gap-4">
      <h2 id={id} className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
        {title}
      </h2>
      <Link
        href={linkHref}
        className="rounded-sm text-sm font-semibold text-soft transition-colors hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
      >
        {linkLabel}
      </Link>
    </div>
  );
}

import { Icon } from "@/components/ui/icon";
import type { LegalSection } from "@/features/support/types";

type LegalDocumentProps = {
  updated: string;
  sections: readonly LegalSection[];
};

export function LegalDocument({ updated, sections }: LegalDocumentProps) {
  return (
    <article className="flex max-w-3xl flex-col gap-8">
      <p
        role="note"
        className="flex items-start gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4 text-sm text-bright"
      >
        <Icon name="info" className="mt-0.5 size-5 shrink-0 text-accent" />
        Draft in plain language — to be replaced with the reviewed legal text before launch.
      </p>
      <p className="text-sm text-soft">Last updated {updated}</p>
      <ol className="flex flex-col gap-8">
        {sections.map((section, index) => (
          <li key={section.heading} className="flex flex-col gap-2">
            <h2 className="font-display text-xl font-bold">
              <span className="mr-2 text-accent">{index + 1}.</span>
              {section.heading}
            </h2>
            <p className="leading-relaxed text-bright">{section.body}</p>
          </li>
        ))}
      </ol>
    </article>
  );
}

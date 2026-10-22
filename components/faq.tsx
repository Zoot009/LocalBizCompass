import { Plus } from "lucide-react";

export type FaqItem = { q: string; a: string };

// Native <details>, numbered Q.01, Q.02… inside one ruled frame.
export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-ink/15 border border-ink/30 bg-white">
      {items.map((f, i) => (
        <details key={f.q} className="group open:bg-tint/60">
          <summary className="flex cursor-pointer list-none items-start gap-4 px-5 py-4 font-bold hover:text-blueprint">
            <span className="mt-0.5 shrink-0 font-mono text-xs font-medium text-signal-text">Q.{String(i + 1).padStart(2, "0")}</span>
            <span className="flex-1">{f.q}</span>
            <Plus aria-hidden className="mt-0.5 size-5 shrink-0 text-blueprint transition-transform group-open:rotate-45" />
          </summary>
          <p className="pr-5 pb-5 pl-14 leading-relaxed text-muted-foreground">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

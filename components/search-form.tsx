import { ArrowRight, MapPin, Search } from "lucide-react";
import Form from "next/form";
import { cn, signalButton } from "@/lib/utils";

// GET form to /search; next/form makes it a client-side navigation. Laid out like a spec form: field A, field B, go.
export function SearchForm({ q = "", loc = "", big = false }: { q?: string; loc?: string; big?: boolean }) {
  const cell = "flex min-w-0 flex-1 flex-col justify-center gap-1 px-4 py-2.5 focus-within:bg-tint";
  const label = "font-mono text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase";
  const input = "w-full min-w-0 bg-transparent font-semibold outline-none placeholder:font-normal placeholder:text-muted-foreground";
  return (
    <Form action="/search" role="search" className="flex w-full flex-col border border-ink bg-white text-ink shadow-[0_24px_48px_-28px_rgb(0_0_0/0.55)] sm:flex-row">
      <label className={cn(cell, "border-b border-ink/25 sm:border-r sm:border-b-0", big && "sm:py-3.5")}>
        <span className={label}>A · What</span>
        <span className="flex items-center gap-2">
          <Search aria-hidden className="size-4 shrink-0 text-blueprint" />
          <input name="q" defaultValue={q} placeholder="e.g. dentist" className={input} />
        </span>
      </label>
      <label className={cn(cell, big && "sm:py-3.5")}>
        <span className={label}>B · Where</span>
        <span className="flex items-center gap-2">
          <MapPin aria-hidden className="size-4 shrink-0 text-blueprint" />
          <input name="loc" defaultValue={loc} placeholder="City or area" className={input} />
        </span>
      </label>
      <button type="submit" className={cn(signalButton, "shrink-0 font-mono tracking-wide uppercase", big ? "py-4 sm:px-8" : "py-3.5")}>
        Find <ArrowRight aria-hidden className="size-4" />
      </button>
    </Form>
  );
}

import { ArrowRight, Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { RatingPill } from "@/components/rating";
import { Thumb } from "@/components/thumb";
import { type Business, businessPath, pickBusinesses } from "@/lib/data";
import { cn, inputClass, signalButton } from "@/lib/utils";

// First step of the review, claim and edit flows: find the place by name and city.
export async function BusinessPicker({ q, path, cta }: { q: string; path: string; cta: string }) {
  const results = await pickBusinesses(q);

  return (
    <div>
      <Form action={path} role="search" className="border border-ink bg-white p-4 sm:p-5">
        <label htmlFor="picker-q" className="font-mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">
          Business name and city
        </label>
        <div className="mt-2 flex gap-2">
          <input id="picker-q" name="q" defaultValue={q} placeholder="e.g. Corner Bakery Lisbon" className={inputClass} />
          <button type="submit" className={cn(signalButton, "shrink-0 px-4")}>
            <Search className="size-4" /> <span className="max-sm:sr-only">Find it</span>
          </button>
        </div>
      </Form>

      {q && (
        <div className="mt-6">
          {results.length ? (
            <>
              <p className="font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">Matches for &ldquo;{q}&rdquo;</p>
              <ul className="mt-2 divide-y divide-ink/15 border border-ink/30 bg-white">
                {results.map((b) => (
                  <li key={b.id}>
                    <Link href={`${path}?biz=${encodeURIComponent(b.slug)}`} className="group flex items-center gap-4 p-3 pr-4 hover:bg-tint">
                      <Thumb name={b.name} src={b.thumbnail} className="size-14 text-sm" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-bold group-hover:text-blueprint">{b.name}</span>
                        <span className="block truncate text-sm text-muted-foreground">{b.address}</span>
                      </span>
                      <span className="hidden items-center gap-1 font-mono text-sm font-medium text-blueprint sm:flex">
                        {cta} <ArrowRight className="size-4" />
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="border border-dashed border-ink/40 bg-grid-light p-6 text-center text-muted-foreground">
              Nothing matched &ldquo;{q}&rdquo;. Try fewer words, or{" "}
              <Link href="/add-a-business" className="font-bold text-blueprint underline underline-offset-4">
                add the business
              </Link>
              .
            </p>
          )}
        </div>
      )}
    </div>
  );
}

// The chosen place above a form, with a way back to the finder.
export function SelectedBusiness({ business: b, path }: { business: Business; path: string }) {
  return (
    <div className="flex items-center gap-4 border border-ink/30 bg-tint p-3 pr-4">
      <Thumb name={b.name} src={b.thumbnail} className="size-16" />
      <div className="min-w-0 flex-1">
        <p className="font-mono text-[10px] tracking-[0.16em] text-muted-foreground uppercase">Selected</p>
        <Link href={businessPath(b)} className="block truncate text-lg font-bold hover:text-blueprint">
          {b.name}
        </Link>
        <RatingPill rating={b.rating} count={b.reviewCount} />
      </div>
      <Link href={path} className="shrink-0 border border-ink/30 bg-white px-3 py-2 font-mono text-sm font-medium text-blueprint hover:border-blueprint">
        Change
      </Link>
    </div>
  );
}

export const firstParam = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : (v ?? "")).trim().slice(0, 120);

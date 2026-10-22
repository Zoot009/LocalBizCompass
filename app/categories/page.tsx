import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CategoryIcon } from "@/components/category-icon";
import { Band, pad, SheetLabel } from "@/components/drafting";
import { getCities, getGroups } from "@/lib/data";
import { formatCount, plural } from "@/lib/format";
import { pageMeta } from "@/lib/site";
import { categoryHref } from "@/lib/utils";

export const metadata = pageMeta({
  title: "Category index",
  description: "The full index of business categories we survey, from dentists and plumbers to cafés and car repair, grouped and counted.",
  path: "/categories",
});

export default async function CategoriesPage() {
  const [groups, cities] = await Promise.all([getGroups(), getCities()]);
  const total = groups.reduce((n, g) => n + g.categories.length, 0);

  return (
    <>
      <Band dark className="pt-8 pb-12">
        <Breadcrumbs dark items={[{ name: "Categories", href: "/categories" }]} />
        <SheetLabel dark className="mt-8">
          Sheet 02: Category index
        </SheetLabel>
        <h1 className="mt-3 text-4xl sm:text-6xl">Every category, in one index</h1>
        <p className="mt-4 max-w-2xl text-white/85">
          {total > 0
            ? `${plural(total, "category", "categories")} in ${plural(groups.length, "group", "groups")}, surveyed across ${plural(cities.length, "city", "cities")}. Pick one to search it everywhere.`
            : "The index is being drawn up. Categories appear here as soon as the first businesses are surveyed."}
        </p>
        {groups.length > 0 && (
          <nav aria-label="Jump to a group" className="mt-8 flex flex-wrap gap-2">
            {groups.map((g, i) => (
              <a key={g.slug} href={`#${g.slug}`} className="inline-flex items-center gap-2 border border-cyan/50 px-3 py-1.5 text-sm font-semibold hover:border-white hover:bg-white/10">
                <span className="font-mono text-[11px] text-cyan">{pad(i + 1)}</span> {g.name}
              </a>
            ))}
          </nav>
        )}
      </Band>

      <div className="mx-auto max-w-6xl space-y-16 px-4 pt-14 pb-20">
        {groups.map((g, i) => (
          <section key={g.slug} id={g.slug} aria-labelledby={`${g.slug}-h`} className="scroll-mt-28">
            <div className="flex flex-wrap items-end justify-between gap-3 border-b-2 border-ink pb-3">
              <h2 id={`${g.slug}-h`} className="flex items-center gap-3 text-2xl sm:text-3xl">
                <span className="flex size-12 shrink-0 items-center justify-center rounded-full border-2 border-blueprint text-blueprint">
                  <CategoryIcon name={g.icon} className="size-5" />
                </span>
                <span>
                  <span className="block font-mono text-[11px] font-medium tracking-[0.16em] text-signal-text uppercase">Group {pad(i + 1)}</span>
                  {g.name}
                </span>
              </h2>
              <p className="font-mono text-xs text-muted-foreground">{plural(g.categories.length, "category", "categories")}</p>
            </div>
            <ul className="grid grid-cols-1 border-l border-ink/15 sm:grid-cols-2 lg:grid-cols-3">
              {g.categories.map((c) => (
                <li key={c.slug} className="border-r border-b border-ink/15">
                  {c.total ? (
                    <Link href={categoryHref(c.name)} className="group flex items-center justify-between gap-3 px-4 py-3.5 hover:bg-tint">
                      <span className="min-w-0 truncate font-semibold group-hover:text-blueprint">{c.name}</span>
                      <span className="flex shrink-0 items-center gap-2 font-mono text-xs text-muted-foreground">
                        {formatCount(c.total)}
                        <ArrowRight className="size-3.5 text-blueprint opacity-0 transition-opacity group-hover:opacity-100" />
                      </span>
                    </Link>
                  ) : (
                    <span className="flex items-center justify-between gap-3 px-4 py-3.5 text-muted-foreground">
                      <span className="min-w-0 truncate">{c.name}</span>
                      <span className="shrink-0 font-mono text-[11px] tracking-wider uppercase">Not surveyed yet</span>
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

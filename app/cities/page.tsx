import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CityCard } from "@/components/cards";
import { Band, SheetLabel } from "@/components/drafting";
import { getCities } from "@/lib/data";
import { formatCount, plural } from "@/lib/format";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "City index",
  description: "Every city we survey, listed by country. Open one to see its businesses ranked by category and neighbourhood.",
  path: "/cities",
});

export default async function CitiesPage() {
  const cities = await getCities();
  const byCountry = [...Map.groupBy(cities, (c) => c.country)].sort(([a], [b]) => a.localeCompare(b));

  return (
    <>
      <Band dark className="pt-8 pb-12">
        <Breadcrumbs dark items={[{ name: "Cities", href: "/cities" }]} />
        <SheetLabel dark className="mt-8">
          Sheet 04: City index
        </SheetLabel>
        <h1 className="mt-3 text-4xl sm:text-6xl">Choose your city</h1>
        <p className="mt-4 max-w-2xl text-white/85">
          {cities.length
            ? `${plural(cities.length, "city", "cities")} in ${plural(byCountry.length, "country", "countries")} so far. Each one is broken down by category and neighbourhood.`
            : "No cities are on the map yet. They appear here as soon as the first businesses are surveyed."}
        </p>
      </Band>

      <div className="mx-auto max-w-6xl px-4 pt-14 pb-20">
        {cities.length > 0 && (
          <section aria-labelledby="most-h">
            <h2 id="most-h" className="border-b-2 border-ink pb-3 text-2xl sm:text-3xl">
              Most surveyed
            </h2>
            <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {cities.slice(0, 12).map((c) => (
                <li key={c.slug}>
                  <CityCard city={c} />
                </li>
              ))}
            </ul>
          </section>
        )}

        {byCountry.length > 0 && (
          <section aria-labelledby="all-h" className="mt-16">
            <h2 id="all-h" className="border-b-2 border-ink pb-3 text-2xl sm:text-3xl">
              By country
            </h2>
            <div className="mt-6 columns-1 gap-8 sm:columns-2 lg:columns-3">
              {byCountry.map(([country, list]) => (
                <section key={country} aria-label={country} className="mb-6 break-inside-avoid border border-ink/20">
                  <h3 className="flex items-center justify-between gap-3 border-b border-ink/20 bg-tint px-4 py-2 text-base">
                    {country}
                    <span className="font-mono text-[11px] font-medium text-muted-foreground">{formatCount(list.length)}</span>
                  </h3>
                  <ul className="divide-y divide-ink/10">
                    {list
                      .sort((a, b) => a.name.localeCompare(b.name))
                      .map((c) => (
                        <li key={c.slug}>
                          <Link href={`/${c.slug}`} className="flex items-baseline justify-between gap-3 px-4 py-2 text-sm hover:bg-tint hover:text-blueprint">
                            <span className="min-w-0 font-semibold">{c.state && c.state !== country && c.state !== c.name ? `${c.name}, ${c.state}` : c.name}</span>
                            <span className="shrink-0 font-mono text-[11px] text-muted-foreground">{formatCount(c.listed)}</span>
                          </Link>
                        </li>
                      ))}
                  </ul>
                </section>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}

import Link from "next/link";
import { notFound } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { CategoryTile, ClaimBanner, FieldNote, Measured, PlaceCard, Schedule, Section } from "@/components/cards";
import { Band, Dimension, pad, SheetLabel } from "@/components/drafting";
import { SearchForm } from "@/components/search-form";
import { getAreaListings, getCities, getCity, getCityListings, getTopBusinesses, listingPath } from "@/lib/data";
import { formatCount, joinList } from "@/lib/format";
import { pageMeta } from "@/lib/site";

// Every city is prerendered at build; a city added later renders on its first visit.
export const generateStaticParams = async () => (await getCities()).map((c) => ({ city: c.slug }));

async function load(params: PageProps<"/[city]">["params"]) {
  const city = (await getCity((await params).city)) ?? notFound();
  return { city, listings: await getCityListings(city) };
}

export async function generateMetadata({ params }: PageProps<"/[city]">) {
  const { city, listings } = await load(params);
  return pageMeta({
    title: `${city.label}: local businesses by category`,
    description: `A survey of ${formatCount(city.listed)} businesses in ${city.name}: ${joinList(
      listings.slice(0, 4).map((l) => l.category.lower),
    )} and more, each list ranked by rating and review count, with hours, phone numbers and maps.`,
    path: `/${city.slug}`,
  });
}

export default async function CityPage({ params }: PageProps<"/[city]">) {
  const { city, listings } = await load(params);
  const [areaListings, top, withQuotes] = await Promise.all([
    getAreaListings(city),
    getTopBusinesses({ city, limit: 8 }),
    getTopBusinesses({ city, limit: 14, withQuote: true }),
  ]);
  const quoted = withQuotes.filter((b) => !top.some((t) => t.id === b.id)).slice(0, 6);
  const areas = [...Map.groupBy(areaListings, (l) => l.area.slug).values()].sort(
    (a, b) => b.reduce((n, l) => n + l.count, 0) - a.reduce((n, l) => n + l.count, 0),
  );
  const measures = [
    [city.listed, "Places"],
    [listings.length, "Categories"],
    ...(areas.length ? ([[areas.length, "Zones"]] as const) : []),
  ] as const;

  return (
    <>
      <Band dark className="pt-8 pb-14">
        <Breadcrumbs dark items={[{ name: city.name, href: `/${city.slug}` }]} />
        <div className="mt-8 grid items-end gap-10 lg:grid-cols-[1.3fr_1fr]">
          <div className="min-w-0">
            <SheetLabel dark>Site survey · {city.state && city.state !== city.name && city.state !== city.country ? `${city.state}, ${city.country}` : city.country}</SheetLabel>
            <h1 className="mt-3 text-5xl text-balance sm:text-7xl">{city.name}</h1>
            <p className="mt-4 max-w-xl text-white/85">
              The city&apos;s businesses, sorted into ranked lists by category and neighbourhood. Start with a category below or search for
              something specific.
            </p>
          </div>
          <dl className="grid grid-cols-3 gap-4">
            {measures.map(([n, label]) => (
              <div key={label} className="flex min-w-0 flex-col">
                <Dimension className="text-cyan/70" />
                <dt className="order-last font-mono text-[11px] tracking-[0.14em] text-cyan uppercase">{label}</dt>
                <dd className="mt-2 font-mono text-2xl font-semibold">{formatCount(n)}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-10">
          <SearchForm loc={city.name} />
        </div>
      </Band>

      <div className="mx-auto max-w-6xl space-y-20 px-4 pt-16 pb-20">
        <Section title={`What's surveyed in ${city.name}`} kicker="Categories" id="categories">
          {listings.length ? (
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4">
              {listings.map((l) => (
                <li key={l.category.slug}>
                  <CategoryTile category={l.category} count={l.count} href={listingPath(l)} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="border border-dashed border-ink/40 bg-grid-light p-6 text-muted-foreground">
              No category in {city.name} has enough businesses for a ranked list yet.{" "}
              <Link href="/add-a-business" className="font-semibold text-blueprint underline underline-offset-4">
                Add a business
              </Link>{" "}
              to help fill it in.
            </p>
          )}
        </Section>
      </div>

      {top.length > 0 && (
        <Band dark className="py-20">
          <Section title={`Highest ranked in ${city.name}`} kicker="Top rated" id="top" dark>
            <div className="grid grid-cols-1 gap-10 text-cyan lg:grid-cols-[1fr_1.1fr] lg:items-start">
              <Measured top="Rank 01" side={city.name}>
                <PlaceCard business={top[0]} rank={1} />
              </Measured>
              {top.length > 1 && (
                <div className="text-white">
                  <p className="font-mono text-[11px] tracking-[0.16em] text-cyan uppercase">Schedule · Ranks 02 to {pad(top.length)}</p>
                  <div className="mt-3">
                    <Schedule businesses={top.slice(1)} start={2} />
                  </div>
                </div>
              )}
            </div>
          </Section>
        </Band>
      )}

      <div className="mx-auto max-w-6xl space-y-20 px-4 pt-20 pb-20">
        {areas.length > 0 && (
          <Section title="Neighbourhoods" kicker="Zones" id="areas">
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {areas.map((ls, i) => (
                <li key={ls[0].area.slug} className="border border-ink/30">
                  <p className="flex items-center justify-between gap-3 border-b border-ink/30 bg-tint px-4 py-2.5">
                    <span className="min-w-0 truncate font-bold">{ls[0].area.name}</span>
                    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">Zone {pad(i + 1)}</span>
                  </p>
                  <ul className="divide-y divide-ink/10">
                    {ls.map((l) => (
                      <li key={l.category.slug}>
                        <Link href={listingPath(l)} className="flex items-center justify-between gap-3 px-4 py-2 text-sm hover:bg-tint hover:text-blueprint">
                          <span className="min-w-0 truncate font-semibold">{l.category.name}</span>
                          <span className="shrink-0 font-mono text-xs text-muted-foreground">{l.count}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {quoted.length > 0 && (
          <Section title={`Field notes from ${city.name}`} kicker="In their words" id="quotes">
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {quoted.map((b, i) => (
                <li key={b.id}>
                  <FieldNote business={b} n={i + 1} />
                </li>
              ))}
            </ul>
          </Section>
        )}

        <ClaimBanner />
      </div>
    </>
  );
}

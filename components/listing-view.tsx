import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PlaceCard, Section } from "@/components/cards";
import { CategoryIcon } from "@/components/category-icon";
import { Band, Dimension, RegMarks, SheetLabel } from "@/components/drafting";
import { Faq, type FaqItem } from "@/components/faq";
import { areaView, GoogleMap } from "@/components/google-map";
import { JsonLd } from "@/components/json-ld";
import { Thumb } from "@/components/thumb";
import { type Business, businessPath, getAreaListings, getCityListings, getOtherCities, type Listing, listingPath, opensOnSunday } from "@/lib/data";
import { joinList, plural } from "@/lib/format";
import { absoluteUrl, pageMeta, SITE_NAME } from "@/lib/site";
import { cityLabel, pill } from "@/lib/utils";

const placeName = (l: Listing) => (l.area ? `${l.area.name}, ${l.city.name}` : l.city.name);

export function listingMeta(l: Listing) {
  const n = l.businesses.length;
  return pageMeta({
    title: `${n} best ${l.category.lower} in ${placeName(l)}, ranked`,
    description: `${n} ${l.category.lower} in ${placeName(l)}, ranked by rating weighed against review count. ${joinList(
      l.businesses.slice(0, 3).map((b) => b.name),
    )} lead the list. Hours, phone numbers, maps and directions for each.`,
    path: listingPath(l),
  });
}

// "Top X in City" and "Top X in Area, City" share this layout.
export async function ListingView({ listing: l }: { listing: Listing }) {
  const { city, category, area, businesses } = l;
  const place = placeName(l);
  const heading = `${category.name} in ${place}`;
  const parentPath = listingPath({ city, category });

  const [cityListings, areas, otherCities, cityAreas] = await Promise.all([
    getCityListings(city),
    getAreaListings(city, category),
    getOtherCities(category, city),
    area ? getAreaListings(city) : Promise.resolve([]),
  ]);
  const parentCount = cityListings.find((x) => x.category.id === category.id)?.count ?? businesses.length;
  const related = cityListings
    .filter((x) => x.category.id !== category.id)
    .sort((a, b) => Number(b.category.group === category.group) - Number(a.category.group === category.group))
    .slice(0, 10);
  const sameArea = cityAreas.filter((x) => x.area.slug === area?.slug && x.category.id !== category.id);
  const mapArea = areaView(businesses.flatMap((b) => (b.geo ? [b.geo] : [])));
  const figure = businesses.find((b) => b.thumbnail);
  const others = otherCities.map((x) => x.city);

  return (
    <>
      <Band dark className="pt-8 pb-12">
        <Breadcrumbs
          dark
          items={[
            { name: city.name, href: `/${city.slug}` },
            { name: category.name, href: parentPath },
            ...(area ? [{ name: area.name, href: listingPath(l) }] : []),
          ]}
        />
        <div className="mt-8 grid items-center gap-8 lg:grid-cols-[1fr_17rem]">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
            <span className="flex size-16 shrink-0 items-center justify-center rounded-full border-2 border-cyan text-cyan">
              <CategoryIcon name={category.icon} className="size-7" />
            </span>
            <div className="min-w-0">
              <SheetLabel dark>Ranked list{area ? ` · Zone: ${area.name}` : ` · Site: ${city.name}`}</SheetLabel>
              <h1 className="mt-2 text-4xl text-balance sm:text-5xl">{heading}</h1>
              <p className="mt-3 max-w-2xl text-white/85">
                {plural(businesses.length, `${category.singularLower} ranked`, `${category.lower} ranked`)} by rating, weighed against how many
                people gave one.{" "}
                <Link href="/about#rankings" className="font-semibold text-cyan underline underline-offset-4 hover:text-white">
                  See the method
                </Link>
              </p>
            </div>
          </div>
          {figure && (
            <figure className="hidden lg:block">
              <div className="relative border border-cyan/60 p-2">
                <Thumb name={figure.name} src={figure.thumbnail} className="aspect-[16/10] w-full" />
                <RegMarks className="text-cyan" />
              </div>
              <figcaption className="mt-2 truncate font-mono text-[11px] tracking-[0.14em] text-cyan uppercase">Fig. 1 · {figure.name}</figcaption>
            </figure>
          )}
        </div>
      </Band>

      <div className="mx-auto max-w-6xl px-4 pt-8 pb-20">
        {areas.length > 0 && (
          <nav aria-label="Neighbourhoods" className="-mx-4 overflow-x-auto px-4 pb-2">
            <p className="font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">Zones</p>
            <ul className="mt-2 flex gap-2 whitespace-nowrap">
              <li>
                <Link href={parentPath} aria-current={!area ? "page" : undefined} className={pill(!area)}>
                  All of {city.name} · {parentCount}
                </Link>
              </li>
              {areas.map((a) => (
                <li key={a.area.slug}>
                  <Link href={listingPath(a)} aria-current={a.area.slug === area?.slug ? "page" : undefined} className={pill(a.area.slug === area?.slug)}>
                    {a.area.name} · {a.count}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        {mapArea && (
          <div className="mt-6">
            <Dimension label={`Plan · ${place}`} className="mb-2 text-blueprint" />
            <div className="relative border border-ink p-1.5">
              <GoogleMap area={mapArea} title={`Map of ${place}`} className="h-64 sm:h-80" />
            </div>
          </div>
        )}

        <ol className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {businesses.map((b, i) => (
            <li key={b.id}>
              <PlaceCard business={b} rank={i + 1} />
            </li>
          ))}
        </ol>

        <div className="mt-20 grid grid-cols-1 gap-12 lg:grid-cols-[1.4fr_1fr]">
          <Section title="Notes on this list" kicker={`${category.name} · ${place}`} id="faq">
            <Faq items={listingFaqs(l)} />
          </Section>
          <div className="space-y-10">
            {sameArea.length > 0 && <Chips title={`Also in ${area!.name}`} links={sameArea.map((x) => ({ href: listingPath(x), label: `${x.category.name} · ${x.count}` }))} />}
            {related.length > 0 && <Chips title={`More in ${city.name}`} links={related.map((x) => ({ href: listingPath(x), label: x.category.name }))} />}
            {otherCities.length > 0 && (
              <Chips title={`${category.name} elsewhere`} links={otherCities.map((x) => ({ href: listingPath(x), label: cityLabel(x.city, others) }))} />
            )}
          </div>
        </div>
      </div>

      <JsonLd
        data={{
          "@type": "ItemList",
          name: heading,
          numberOfItems: businesses.length,
          itemListElement: businesses.map((b, i) => ({ "@type": "ListItem", position: i + 1, name: b.name, url: absoluteUrl(businessPath(b)) })),
        }}
      />
    </>
  );
}

function Chips({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <section>
      <h2 className="border-b border-ink/20 pb-2 text-xl">{title}</h2>
      <ul className="mt-4 flex flex-wrap gap-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className={pill()}>
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

// Answers written from the list itself, so each page's FAQ is its own.
function listingFaqs(l: Listing): FaqItem[] {
  const cat = l.category.lower;
  const place = placeName(l);
  const list = l.businesses;
  const rated = (b: Business) =>
    b.rating === null ? b.name : `${b.name} (${b.rating.toFixed(1)}★ from ${plural(b.reviewCount, "review", "reviews")})`;
  const top = list.filter((b) => b.rating !== null).slice(0, 3);
  const areas = [...new Set(list.flatMap((b) => (b.area ? [b.area.name] : [])))];
  const withHours = list.filter((b) => b.hours.length);
  const sunday = withHours.filter(opensOnSunday);
  const sundayHours = (b: Business) => b.hours.find(([d]) => d === "sunday")![1];
  const mostReviewed = [...list].sort((a, b) => b.reviewCount - a.reviewCount).slice(0, 3).filter((b) => b.reviewCount);
  const online = list.filter((b) => b.serviceOptions.online_appointments);

  const faqs: (FaqItem | false)[] = [
    top.length > 0 && {
      q: `Which ${cat} in ${place} come out on top?`,
      a: `Once each rating is weighed against its number of reviews, the leaders are ${joinList(top.map(rated))}.`,
    },
    {
      q: `How many ${cat} in ${place} are on ${SITE_NAME}?`,
      a: `This list covers ${plural(list.length, l.category.singularLower, cat)}${
        !l.area && areas.length > 1 ? `, across ${areas.length} neighbourhoods including ${joinList(areas.slice(0, 3))}` : ""
      }.`,
    },
    withHours.length > 0 && {
      q: `Are any ${cat} in ${place} open on Sundays?`,
      a: sunday.length
        ? `${sunday.length} of the ${withHours.length} with published hours open on Sundays, such as ${joinList(
            sunday.slice(0, 3).map((b) => `${b.name} (${sundayHours(b)})`),
          )}. Hours change, so call ahead if it matters.`
        : `None of the ${withHours.length} with published hours open on Sundays. Hours change, so it is worth a call.`,
    },
    mostReviewed.length > 0 && {
      q: `Which ${cat} in ${place} have the most reviews?`,
      a: `${joinList(mostReviewed.map((b) => `${b.name} (${plural(b.reviewCount, "review", "reviews")})`))}.`,
    },
    online.length > 0 && {
      q: `Can I book ${cat} in ${place} online?`,
      a: `Yes. ${plural(online.length, `${l.category.singularLower} takes`, `${cat} take`)} online appointments, including ${joinList(online.slice(0, 3).map((b) => b.name))}.`,
    },
  ];
  return faqs.filter((f): f is FaqItem => !!f);
}

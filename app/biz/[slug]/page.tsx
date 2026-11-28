import { Check, ExternalLink, Globe, MapPin, Navigation, PencilLine, Phone, Star, X } from "lucide-react";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { PlaceCard, Section, telHref } from "@/components/cards";
import { Band, pad, RegMarks, SheetLabel } from "@/components/drafting";
import { GoogleMap } from "@/components/google-map";
import { HoursTable } from "@/components/hours-table";
import { JsonLd } from "@/components/json-ld";
import { OpenStatus } from "@/components/open-status";
import { RatingPill, Stars } from "@/components/rating";
import { ShareButton } from "@/components/share-button";
import { Thumb } from "@/components/thumb";
import { type Business, businessPath, getAreaListings, getBusiness, getNearby, listingPath } from "@/lib/data";
import { humanise, plural } from "@/lib/format";
import { absoluteUrl, pageMeta } from "@/lib/site";
import { cn, signalButton } from "@/lib/utils";

// ~205,000 places: none at build, each rendered on its first visit and cached (see app/layout.tsx).
export const generateStaticParams = () => [];

const decode = (s: string) => {
  try {
    return decodeURIComponent(s);
  } catch {
    return s;
  }
};

// Also serves /<location>/<slug> (app/[city]/[category] passes `location`). A business with a URL location lives
// there: its /biz/<slug> redirects for good (308), and any other location is a 404.
async function load(params: Promise<{ slug: string; location?: string }>) {
  const { slug, location } = await params;
  const found = (await getBusiness(decode(slug))) ?? notFound();
  const at = found.business.urlLocation;
  if (location === undefined && at) permanentRedirect(businessPath(found.business));
  if (location !== undefined && location !== at) notFound();
  return found;
}

const placeOf = (b: Business) => (b.area ? `${b.area.name}, ${b.city.name}` : b.city.name);

export async function generateMetadata({ params }: PageProps<"/biz/[slug]">) {
  const { business: b, categories } = await load(params);
  const kind = b.type ?? categories[0].singular;
  const rating = b.rating !== null && b.reviewCount ? ` ${b.rating.toFixed(1)} stars from ${plural(b.reviewCount, "review", "reviews")}.` : "";
  return pageMeta({
    title: `${b.name} (${placeOf(b)})`,
    description: `${kind} in ${placeOf(b)}.${rating} Address, opening hours, phone, map and directions for ${b.name}.`,
    path: businessPath(b),
  });
}

const directionsUrl = (b: Business) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${b.name}, ${b.address}`)}`;
const action = "flex items-center gap-3 border-t border-ink/20 px-4 py-3 text-sm font-semibold hover:bg-tint hover:text-blueprint";

export default async function BusinessPage({ params }: PageProps<"/biz/[slug]">) {
  const { business: b, categories } = await load(params);
  const category = categories[0];
  const [more, areaListings] = await Promise.all([getNearby(b, category, 3), getAreaListings(b.city, category)]);
  const areaListing = b.area && areaListings.find((l) => l.area.slug === b.area!.slug);
  const moreIn = b.area && more.filter((x) => x.area?.slug === b.area!.slug).length >= 2 ? b.area.name : b.city.name;

  // Service options and extension groups merged by their shown name, so "Service options" can't appear twice.
  const facts = [
    ...Object.entries(b.serviceOptions).map(([k, v]) => ({ group: "Service options", label: humanise(k), available: v })),
    ...b.extensions.flatMap((e) => e.items.map((label) => ({ group: humanise(e.group), label, available: true }))),
  ];
  const amenities = [...Map.groupBy(facts, (f) => f.group)].map(([group, items]) => ({ group, items: [...new Map(items.map((i) => [i.label.toLowerCase().replace(/[^\p{L}\p{N}]/gu, ""), i])).values()] }));
  const types = [...new Set(b.types)];
  const site = b.website ? new URL(b.website).hostname.replace(/^www\./, "") : null;
  const hasAbout = !!(b.description || b.quote || types.length);
  const sections = [
    hasAbout && { id: "about", label: "About" },
    { id: "visit", label: "Hours & map" },
    amenities.length > 0 && { id: "amenities", label: "Facilities" },
    { id: "ratings", label: "Ratings" },
  ].filter((s): s is { id: string; label: string } => !!s);
  const slug = encodeURIComponent(b.slug);

  return (
    <>
      <Band dark className="pt-8 pb-12">
        <Breadcrumbs
          dark
          items={[
            { name: b.city.name, href: `/${b.city.slug}` },
            { name: category.name, href: listingPath({ city: b.city, category }) },
            ...(areaListing ? [{ name: areaListing.area.name, href: listingPath(areaListing) }] : []),
            { name: b.name, href: businessPath(b) },
          ]}
        />
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_22rem]">
          <div className="flex min-w-0 flex-col gap-6 sm:flex-row">
            <div className="relative shrink-0 self-start border border-cyan/60 p-1.5">
              <Thumb name={b.name} src={b.thumbnail} className="size-24 text-2xl sm:size-36 sm:text-4xl" />
            </div>
            <div className="min-w-0">
              <SheetLabel dark>{b.type ?? category.singular}</SheetLabel>
              <h1 className="mt-2 text-4xl leading-tight text-balance sm:text-5xl">{b.name}</h1>
              <RatingPill rating={b.rating} count={b.reviewCount} dark className="mt-3" />
              <p className="mt-3 flex items-center gap-1.5 text-white/85">
                <MapPin aria-hidden className="size-4 shrink-0 text-cyan" /> {placeOf(b)}
              </p>
              <OpenStatus hours={b.hours} onDark className="mt-1 text-sm" />
              <ul className="mt-4 flex flex-wrap gap-2" aria-label="Listed under">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link href={listingPath({ city: b.city, category: c })} className="block border border-cyan/50 px-2.5 py-1 font-mono text-xs hover:border-white hover:bg-white/10">
                      {c.singular}
                    </Link>
                  </li>
                ))}
                {b.price && <li className="border border-cyan/50 px-2.5 py-1 font-mono text-xs">{b.price}</li>}
              </ul>
            </div>
          </div>

          {/* Key facts first on phones: every way to reach the business, before the long content. */}
          <aside aria-label="Contact" className="border border-ink bg-white text-ink">
            <p className="flex items-center justify-between px-4 py-2 font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">
              <span>Contact block</span>
              <span className="truncate pl-3">{b.city.name}</span>
            </p>
            {b.phone && (
              <a href={telHref(b.phone)} className={cn(signalButton, "w-full justify-start px-4")}>
                <Phone className="size-4" /> Call {b.phone}
              </a>
            )}
            {b.website && site && (
              // A normal, followed link on purpose: linking to the business is the point of a listing.
              <a href={b.website} target="_blank" rel="noopener" className={action}>
                <Globe className="size-4 shrink-0" /> <span className="truncate">{site}</span> <ExternalLink className="ml-auto size-3.5 shrink-0" />
              </a>
            )}
            <a href={directionsUrl(b)} target="_blank" rel="noopener" className={action}>
              <Navigation className="size-4 shrink-0" /> Get directions <ExternalLink className="ml-auto size-3.5 shrink-0" />
            </a>
            <Link href={`/write-a-review?biz=${slug}`} className={action}>
              <Star className="size-4 shrink-0" /> Write a review
            </Link>
            <div className="grid grid-cols-2 border-t border-ink/20">
              <ShareButton title={b.name} className="flex items-center justify-center gap-2 border-r border-ink/20 py-3 text-sm font-semibold hover:bg-tint" />
              <Link href={`/suggest-an-edit?biz=${slug}`} className="flex items-center justify-center gap-2 py-3 text-sm font-semibold hover:bg-tint">
                <PencilLine className="size-4" /> Fix this listing
              </Link>
            </div>
          </aside>
        </div>
      </Band>

      <div className="mx-auto grid max-w-6xl grid-cols-1 items-start gap-10 px-4 pt-10 lg:grid-cols-[1fr_20rem]">
        <div className="min-w-0 space-y-8">
          <nav aria-label="On this page" className="sticky top-[4.5rem] z-10 flex overflow-x-auto border-b border-ink/20 bg-white/95 backdrop-blur">
            {sections.map((s, i) => (
              <a key={s.id} href={`#${s.id}`} className="shrink-0 border-b-2 border-transparent px-3 py-3 font-mono text-xs tracking-wider whitespace-nowrap uppercase hover:border-signal hover:text-blueprint">
                {pad(i + 1)} {s.label}
              </a>
            ))}
          </nav>

          {hasAbout && (
            <Sheet id="about" n={1} title={`About ${b.name}`}>
              {b.description && <p className="leading-relaxed">{b.description}</p>}
              {b.quote && (
                <figure className={cn("border-l-4 border-signal bg-tint px-5 py-4", b.description && "mt-5")}>
                  <blockquote className="italic">&ldquo;{b.quote}&rdquo;</blockquote>
                  <figcaption className="mt-2 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">From a customer review</figcaption>
                </figure>
              )}
              {types.length > 0 && (
                <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="What they do">
                  {types.map((t) => (
                    <li key={t} className="border border-ink/20 px-2.5 py-1 font-mono text-xs">
                      {t}
                    </li>
                  ))}
                </ul>
              )}
            </Sheet>
          )}

          <Sheet id="visit" n={sections.findIndex((s) => s.id === "visit") + 1} title="Hours & location">
            <div className="grid grid-cols-1 gap-6 md:grid-cols-[1.2fr_1fr]">
              <div>
                <div className="relative border border-ink p-1.5">
                  <GoogleMap place={`${b.name}, ${b.address}`} title={`Map showing ${b.name}`} className="h-64" />
                </div>
                <p className="mt-3 flex gap-2 text-sm">
                  <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-blueprint" /> {b.address}
                </p>
              </div>
              <div>
                {b.hours.length > 0 ? (
                  <HoursTable hours={b.hours} />
                ) : (
                  <p className="border border-dashed border-ink/40 bg-grid-light p-5 text-sm text-muted-foreground">
                    No opening hours on file.{" "}
                    <Link href={`/suggest-an-edit?biz=${slug}`} className="font-semibold text-blueprint underline underline-offset-4">
                      Know them? Add them
                    </Link>
                  </p>
                )}
              </div>
            </div>
          </Sheet>

          {amenities.length > 0 && (
            <Sheet id="amenities" n={sections.findIndex((s) => s.id === "amenities") + 1} title="Facilities and services">
              <div className="space-y-5">
                {amenities.map((g) => (
                  <div key={g.group}>
                    <h3 className="font-mono text-[11px] font-medium tracking-[0.16em] text-muted-foreground uppercase">{g.group}</h3>
                    <ul className="mt-2 flex flex-wrap gap-2">
                      {g.items.map((item) => (
                        <li
                          key={item.label}
                          className={cn(
                            "inline-flex items-center gap-1.5 border px-2.5 py-1 text-sm",
                            item.available ? "border-blueprint/40 text-ink" : "border-ink/15 text-muted-foreground line-through",
                          )}
                        >
                          {item.available ? <Check className="size-3.5 text-blueprint" /> : <X className="size-3.5" />}
                          {!item.available && <span className="sr-only">No </span>}
                          {item.label}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </Sheet>
          )}

          <Sheet id="ratings" n={sections.length} title="Ratings">
            <div className="grid grid-cols-1 border border-ink/30 sm:grid-cols-[12rem_1fr]">
              <div className="bg-grid flex flex-col items-center justify-center gap-2 px-6 py-8 text-white">
                <p className="font-mono text-5xl font-semibold">{b.rating !== null ? b.rating.toFixed(1) : "–"}</p>
                {b.rating !== null && <Stars value={b.rating} dark />}
                <p className="font-mono text-[11px] tracking-[0.14em] text-cyan uppercase">{plural(b.reviewCount, "review", "reviews")}</p>
              </div>
              <div className="p-6 text-sm text-muted-foreground">
                <p>
                  {b.reviewCount ? `${plural(b.reviewCount, "customer has", "customers have")} rated ${b.name}.` : `Nobody has rated ${b.name} yet.`} Our
                  ranking weighs the rating by how many people gave one, so a few early reviews can&apos;t carry a place to the top.
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  <Link href={`/write-a-review?biz=${slug}`} className={signalButton}>
                    Add your review
                  </Link>
                  {b.mapsUrl && b.reviewCount > 0 && (
                    <a href={b.mapsUrl} target="_blank" rel="nofollow noopener" className="inline-flex items-center gap-1.5 border border-ink/30 px-5 py-3 font-semibold text-blueprint hover:border-blueprint">
                      Read reviews on Google <ExternalLink className="size-3.5" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </Sheet>
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24">
          {b.thumbnail && (
            <figure className="hidden lg:block">
              <div className="relative border border-ink p-1.5">
                <Thumb name={b.name} src={b.thumbnail} className="aspect-square w-full" />
                <RegMarks className="text-white" />
              </div>
              <figcaption className="mt-2 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">Fig. 1 · {b.name}</figcaption>
            </figure>
          )}
          <div className="border-2 border-dashed border-signal p-5">
            <p className="font-mono text-[11px] tracking-[0.16em] text-signal-text uppercase">Owner?</p>
            <p className="mt-1 text-lg font-bold">Is this your business?</p>
            <p className="mt-1 text-sm text-muted-foreground">Claim the page for free to keep the details right and reply to reviews.</p>
            <Link href={`/claim?biz=${slug}`} className="mt-4 block border border-ink py-2.5 text-center text-sm font-semibold hover:bg-ink hover:text-white">
              Claim this page
            </Link>
          </div>
        </aside>
      </div>

      <div className="mx-auto max-w-6xl px-4 pt-20 pb-20">
        {more.length > 0 && (
          <Section title={`More ${category.lower} in ${moreIn}`} kicker="Nearby on the plan" id="more">
            <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {more.map((x) => (
                <li key={x.id}>
                  <PlaceCard business={x} />
                </li>
              ))}
            </ul>
          </Section>
        )}
      </div>

      <JsonLd
        data={{
          "@type": category.schemaType,
          "@id": `${absoluteUrl(businessPath(b))}#place`,
          name: b.name,
          url: absoluteUrl(businessPath(b)),
          ...(b.website && { sameAs: [b.website] }),
          ...(b.description && { description: b.description }),
          ...(b.phone && { telephone: b.phone }),
          ...(b.thumbnail && { image: b.thumbnail }),
          ...(b.price && { priceRange: b.price }),
          address: {
            "@type": "PostalAddress",
            streetAddress: b.address,
            addressLocality: b.city.name,
            ...(b.city.state && b.city.state !== b.city.country && { addressRegion: b.city.state }),
            addressCountry: b.city.countryCode.toUpperCase(),
          },
          ...(b.geo && { geo: { "@type": "GeoCoordinates", latitude: b.geo.lat, longitude: b.geo.lng } }),
        }}
      />
    </>
  );
}

function Sheet({ id, n, title, children }: { id: string; n: number; title: string; children: React.ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="scroll-mt-32">
      <div className="flex items-baseline gap-3 border-b-2 border-ink pb-2">
        <span className="font-mono text-xs font-medium text-signal-text">§{pad(n)}</span>
        <h2 id={`${id}-h`} className="text-2xl">
          {title}
        </h2>
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

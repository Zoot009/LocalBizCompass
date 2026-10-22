import { ArrowRight, Phone } from "lucide-react";
import Link from "next/link";
import { CategoryIcon } from "@/components/category-icon";
import { CompassMark, Dimension, pad, RegMarks, SheetLabel } from "@/components/drafting";
import { OpenStatus } from "@/components/open-status";
import { RatingPill, Stars } from "@/components/rating";
import { Cyanotype, Thumb } from "@/components/thumb";
import { type Business, businessPath, type Category, type City, getCoverPhotos, photoFor, SEARCH_FEATURES } from "@/lib/data";
import { plural } from "@/lib/format";
import { SITE_NAME } from "@/lib/site";
import { cellLabel, cn, signalButton } from "@/lib/utils";

export const telHref = (phone: string) => `tel:${phone.replace(/[^\d+]/g, "")}`;

// A sheet of the drawing: mono sheet label, heading and a ruled line, then the content.
export function Section({
  title,
  kicker,
  id,
  action,
  dark,
  children,
  className,
}: {
  title: string;
  kicker?: string;
  id?: string;
  action?: { href: string; label: string };
  dark?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section aria-labelledby={id} className={className}>
      <div className={cn("flex flex-wrap items-end justify-between gap-x-6 gap-y-3 border-b pb-4", dark ? "border-cyan/40" : "border-ink/20")}>
        <div className="min-w-0">
          {kicker && <SheetLabel dark={dark}>{kicker}</SheetLabel>}
          <h2 id={id} className="mt-2 text-3xl text-balance sm:text-4xl">
            {title}
          </h2>
        </div>
        {action && (
          <Link
            href={action.href}
            className={cn(
              "group inline-flex items-center gap-2 font-mono text-sm font-medium",
              dark ? "text-cyan hover:text-white" : "text-blueprint hover:text-signal-text",
            )}
          >
            {action.label} <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        )}
      </div>
      <div className="mt-8">{children}</div>
    </section>
  );
}

const highlights = (b: Business) =>
  Object.entries(SEARCH_FEATURES)
    .filter(([key, f]) => key !== "website" && f.test(b))
    .map(([, f]) => f.label);

// The main card everywhere, laid out like a drawing's title block: picture, name, then ruled cells.
export function PlaceCard({ business: b, rank }: { business: Business; rank?: number }) {
  const facts = highlights(b).slice(0, 2);
  return (
    <article className="group relative flex h-full flex-col border border-ink/30 bg-card text-ink transition-colors hover:border-blueprint">
      <div className="relative border-b border-ink/30">
        <Thumb name={b.name} src={b.thumbnail} className="aspect-[16/10] w-full text-3xl" />
        {rank !== undefined && (
          <span className="absolute top-0 left-0 bg-ink px-2.5 py-1 font-mono text-xs font-medium tracking-wider text-white">No. {pad(rank)}</span>
        )}
        {b.price && <span className="absolute top-0 right-0 bg-white px-2 py-1 font-mono text-xs font-semibold">{b.price}</span>}
      </div>
      <div className="px-4 pt-3.5 pb-3">
        <h3 className="text-lg leading-snug font-bold">
          <Link href={businessPath(b)} className="decoration-signal decoration-2 underline-offset-4 after:absolute after:inset-0 group-hover:text-blueprint group-hover:underline">
            {b.name}
          </Link>
        </h3>
        <p className="mt-1 truncate text-sm text-muted-foreground">{[b.type, b.area?.name ?? b.city.name].filter(Boolean).join(" · ")}</p>
      </div>
      <dl className="grid flex-1 grid-cols-[auto_1fr] border-t border-ink/30 text-sm">
        <div className="border-r border-ink/30 px-4 py-2.5">
          <dt className={cellLabel}>Rating</dt>
          <dd className="mt-1">
            {b.rating !== null ? (
              <span className="flex items-center gap-1.5">
                <span className="font-mono font-semibold">
                  {b.rating.toFixed(1)}
                  <span className="sr-only"> out of 5</span>
                </span>
                <Stars value={b.rating} className="size-3" />
              </span>
            ) : (
              <span className="text-muted-foreground">Not yet</span>
            )}
            {b.reviewCount > 0 && <span className="mt-0.5 block text-xs text-muted-foreground">{plural(b.reviewCount, "review", "reviews")}</span>}
          </dd>
        </div>
        <div className="min-w-0 px-4 py-2.5">
          <dt className={cellLabel}>Today</dt>
          <dd className="mt-1">
            <OpenStatus hours={b.hours} fallback={<span className="text-muted-foreground">{b.hours.length ? "See opening hours" : "Hours not listed"}</span>} />
          </dd>
        </div>
      </dl>
      {b.quote && <p className="line-clamp-2 border-t border-ink/15 px-4 py-2.5 text-sm text-muted-foreground italic">&ldquo;{b.quote}&rdquo;</p>}
      {(facts.length > 0 || b.phone) && (
        <div className="flex items-stretch border-t border-ink/30">
          <ul className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 px-4 py-2.5">
            {facts.map((h) => (
              <li key={h} className="border border-ink/15 px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                {h}
              </li>
            ))}
          </ul>
          {b.phone && (
            <a href={telHref(b.phone)} className="relative z-10 flex shrink-0 items-center gap-1.5 bg-signal px-4 font-mono text-sm font-semibold text-ink hover:bg-signal-dark">
              <Phone className="size-3.5" /> Call
            </a>
          )}
        </div>
      )}
    </article>
  );
}

// A featured card drawn with dimension lines along its top and left edges.
export function Measured({ top, side, children }: { top: string; side: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1rem_1fr]">
      <span aria-hidden className="hidden sm:block" />
      <Dimension label={top} />
      <Dimension vertical label={side} className="hidden sm:flex" />
      {children}
    </div>
  );
}

// Ranked rows for a blue sheet, like a schedule on a drawing: No., name, where, rating.
export function Schedule({ businesses, start = 1 }: { businesses: Business[]; start?: number }) {
  return (
    <ol className="divide-y divide-cyan/25 border-y border-cyan/40">
      {businesses.map((b, i) => (
        <li key={b.id}>
          <Link href={businessPath(b)} className="group grid grid-cols-[2rem_3rem_1fr] items-center gap-x-3 py-3 hover:bg-white/5 sm:grid-cols-[2.5rem_3.5rem_1fr_auto] sm:gap-x-4">
            <span className="font-mono text-sm text-cyan">{pad(start + i)}</span>
            <Thumb name={b.name} src={b.thumbnail} className="size-12 text-xs sm:size-14" />
            <span className="min-w-0">
              <span className="block truncate font-bold decoration-signal decoration-2 underline-offset-4 group-hover:underline">{b.name}</span>
              <span className="block truncate text-sm text-white/80">{[b.type, b.area?.name, b.city.name].filter(Boolean).join(" · ")}</span>
            </span>
            <span className="col-start-3 sm:col-start-auto sm:text-right">
              <RatingPill rating={b.rating} count={b.reviewCount} dark />
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

// Category tile: cyanotype cover photo (or hatching) with a detail-callout icon, name and count.
export async function CategoryTile({ category, count, href }: { category: Category; count?: number; href: string }) {
  const photo = (await getCoverPhotos()).categories.get(category.id) ?? photoFor("categories", category.slug);
  return (
    <Link href={href} className="group flex h-full flex-col border border-ink/30 bg-card transition-colors hover:border-blueprint">
      <span className="bg-grid relative block aspect-[16/9] overflow-hidden border-b border-ink/30">
        {photo ? <Cyanotype src={photo} /> : <span aria-hidden className="hatch absolute inset-0" />}
        <span className="absolute top-2.5 left-2.5 flex size-10 items-center justify-center rounded-full border border-cyan bg-blueprint text-cyan">
          <CategoryIcon name={category.icon} className="size-5" />
        </span>
      </span>
      <span className="flex flex-1 flex-col justify-end gap-0.5 px-3 py-3 sm:px-3.5">
        <span className="leading-snug font-bold group-hover:text-blueprint">{category.name}</span>
        {count !== undefined && <span className="font-mono text-xs text-muted-foreground">{plural(count, "place", "places")}</span>}
      </span>
    </Link>
  );
}

// City card: a site plate with the city's cover photo printed in blue, and its name below.
export async function CityCard({ city }: { city: City }) {
  const photo = (await getCoverPhotos()).cities.get(city.id) ?? photoFor("cities", city.slug);
  const region = city.state && city.state !== city.name && city.state !== city.country ? `${city.state}, ${city.country}` : city.country;
  return (
    <Link href={`/${city.slug}`} className="group block h-full border border-ink/30 bg-card transition-colors hover:border-blueprint">
      <span className="bg-grid relative block aspect-[4/3] overflow-hidden">
        {photo ? (
          <Cyanotype src={photo} />
        ) : (
          <span aria-hidden className="absolute inset-0 flex items-center justify-center font-mono text-7xl text-cyan/70">
            {city.name[0]}
          </span>
        )}
        <RegMarks className="text-cyan/80" />
        <span className="absolute bottom-0 left-0 bg-blueprint px-2 py-1 font-mono text-[11px] tracking-[0.14em] text-cyan uppercase">{city.countryCode}</span>
      </span>
      <span className="flex items-end justify-between gap-3 border-t border-ink/30 px-3.5 py-3">
        <span className="min-w-0">
          <span className="block truncate text-lg font-bold group-hover:text-blueprint">{city.name}</span>
          <span className="block truncate text-sm text-muted-foreground">{region}</span>
        </span>
        <span className="shrink-0 font-mono text-xs text-muted-foreground">{plural(city.listed, "place", "places")}</span>
      </span>
    </Link>
  );
}

// A line from a real customer review, filed like a field note.
export function FieldNote({ business: b, n }: { business: Business; n: number }) {
  return (
    <figure className="flex h-full flex-col border border-ink/30 bg-white">
      <p className="flex items-center justify-between gap-3 border-b border-ink/15 px-4 py-2 font-mono text-[11px] tracking-[0.14em] text-muted-foreground uppercase">
        <span>Field note {pad(n)}</span>
        <span className="truncate">{b.city.name}</span>
      </p>
      <blockquote className="flex-1 px-4 py-4 leading-relaxed">&ldquo;{b.quote}&rdquo;</blockquote>
      <figcaption className="flex items-center gap-3 border-t border-ink/15 px-4 py-3">
        <Thumb name={b.name} src={b.thumbnail} className="size-10 text-[11px]" />
        <span className="min-w-0 text-sm">
          <Link href={businessPath(b)} className="block truncate font-bold hover:text-blueprint hover:underline">
            {b.name}
          </Link>
          <span className="block truncate text-xs text-muted-foreground">From a customer review{b.type ? ` · ${b.type}` : ""}</span>
        </span>
      </figcaption>
    </figure>
  );
}

const sample = [
  ["Hours", "Set and changed by you"],
  ["Website", "Linked, and followed"],
  ["Reviews", "Answered in public"],
  ["Position", "Earned by ratings"],
];

// Owner call-to-action with a labelled sample title block.
export function ClaimBanner() {
  return (
    <section aria-labelledby="claim-h" className="bg-grid relative grid gap-10 px-6 py-12 text-white sm:px-12 md:grid-cols-[1.2fr_1fr] md:items-center">
      <RegMarks className="text-cyan/60" />
      <div>
        <SheetLabel dark>For owners</SheetLabel>
        <h2 id="claim-h" className="mt-3 text-3xl text-balance sm:text-4xl">
          Run a local business? Check your page is drawn right.
        </h2>
        <p className="mt-3 max-w-md text-white/85">
          Claim your free {SITE_NAME} page to correct your hours, answer reviews and send people to your own website. There is nothing
          to pay, and nobody can pay to be placed above you.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/for-businesses" className={signalButton}>
            Claim my page
          </Link>
          <Link href="/add-a-business" className="inline-flex items-center border border-cyan/70 px-5 py-3 font-bold hover:bg-white/10">
            Add a business
          </Link>
        </div>
      </div>
      <SampleSheet />
    </section>
  );
}

// A clearly labelled sample listing, used to show owners what their page carries.
export function SampleSheet() {
  return (
    <figure className="border border-ink bg-white text-ink shadow-[0_30px_60px_-30px_rgb(0_0_0/0.6)]">
      <figcaption className="flex items-center justify-between border-b border-ink/30 px-4 py-2 font-mono text-[11px] tracking-[0.16em] uppercase">
        <span>Sample sheet</span>
        <span className="bg-signal px-1.5 text-ink">Illustration</span>
      </figcaption>
      <div className="flex items-center gap-3 px-4 py-4">
        <CompassMark className="size-10 shrink-0 text-blueprint" />
        <div>
          <p className="text-lg font-bold">Your business</p>
          <p className="text-sm text-muted-foreground">Your category · Your neighbourhood</p>
        </div>
      </div>
      <dl className="grid grid-cols-2 border-t border-ink/30">
        {sample.map(([k, v], i) => (
          <div key={k} className={cn("px-4 py-2.5", i % 2 === 0 && "border-r border-ink/30", i < 2 && "border-b border-ink/30")}>
            <dt className={cellLabel}>{k}</dt>
            <dd className="mt-0.5 text-sm font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}

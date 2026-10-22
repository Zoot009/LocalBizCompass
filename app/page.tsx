import { Compass, Navigation, Scale } from "lucide-react";
import Link from "next/link";
import { CategoryTile, CityCard, ClaimBanner, FieldNote, Measured, PlaceCard, Schedule, Section } from "@/components/cards";
import { Band, Dimension, SheetLabel } from "@/components/drafting";
import { SearchForm } from "@/components/search-form";
import { type Business, businessPath, getCategories, getCities, getStats, getTopBusinesses } from "@/lib/data";
import { formatCount } from "@/lib/format";
import { pageMeta } from "@/lib/site";
import { categoryHref, cn, pill } from "@/lib/utils";

export const metadata = pageMeta({
  title: "Local businesses, surveyed and ranked",
  description:
    "Find dentists, cafés, plumbers, salons and more, city by city. Every list is ranked by rating weighed against review count, never by payment.",
  path: "/",
});

const steps = [
  { icon: Compass, title: "Survey", text: "Search by what and where, or open a city and work through its categories and neighbourhoods." },
  { icon: Scale, title: "Compare", text: "Each list is ordered by rating weighed against review count, so two glowing reviews can't outrank three hundred good ones." },
  { icon: Navigation, title: "Go", text: "Call, open the website or get directions from the page. We never stand between you and the business." },
];

export default async function HomePage() {
  const [stats, categories, cities, top, withQuotes] = await Promise.all([
    getStats(),
    getCategories(),
    getCities(),
    getTopBusinesses({ limit: 8 }),
    getTopBusinesses({ limit: 14, withQuote: true }),
  ]);
  const popular = categories.filter((c) => c.total > 0).sort((a, b) => b.total - a.total);
  const quoted = withQuotes.filter((b) => !top.some((t) => t.id === b.id)).slice(0, 6);
  const measures = [
    [stats.businesses, "Places surveyed"],
    [cities.length, "Cities"],
    [popular.length, "Categories"],
  ] as const;

  return (
    <>
      <Band dark className="pt-12 pb-16 lg:pt-16 lg:pb-20">
        <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <div className="min-w-0">
            <SheetLabel dark>Sheet 01: Survey of local business</SheetLabel>
            <h1 className="mt-5 text-5xl leading-[1.02] text-balance sm:text-6xl lg:text-7xl">We&apos;ve measured the city for you.</h1>
            <p className="mt-6 max-w-xl text-lg text-white/85">
              Every business here is plotted by city, category and neighbourhood, then ranked by its rating weighed against how many
              people gave one. Look it up, check the hours, then call or go.
            </p>
            <div className="mt-9">
              <SearchForm big />
            </div>
            {stats.businesses > 0 && (
              <dl className="mt-10 grid max-w-xl grid-cols-3 gap-4 sm:gap-6">
                {measures.map(([n, label]) => (
                  <div key={label} className="flex min-w-0 flex-col">
                    <Dimension className="text-cyan/70" />
                    <dt className="order-last font-mono text-[10px] tracking-[0.14em] text-cyan uppercase sm:text-[11px]">{label}</dt>
                    <dd className="mt-2 font-mono text-xl font-semibold sm:text-2xl">{formatCount(n)}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
          <SurveyDrawing businesses={top.slice(0, 3)} />
        </div>
      </Band>

      {popular.length > 0 && (
        <Band className="py-20">
          <Section title="Start with what you need" kicker="Sheet 02: Categories" id="categories" action={{ href: "/categories", label: "All categories" }}>
            <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {popular.slice(0, 8).map((c) => (
                <li key={c.slug}>
                  <CategoryTile category={c} count={c.total} href={categoryHref(c.name)} />
                </li>
              ))}
            </ul>
          </Section>
        </Band>
      )}

      {top.length > 0 && (
        <Band dark className="py-20">
          <Section title="Highest ranked in the survey" kicker="Sheet 03: Top rated" id="top" action={{ href: "/search", label: "Search everything" }} dark>
            <div className="grid grid-cols-1 gap-10 text-cyan lg:grid-cols-[1fr_1.1fr] lg:items-start">
              <Measured top="Rank 01" side="Top of the survey">
                <PlaceCard business={top[0]} rank={1} />
              </Measured>
              {top.length > 1 && (
                <div className="text-white">
                  <p className="font-mono text-[11px] tracking-[0.16em] text-cyan uppercase">Schedule · Ranks 02 to {String(top.length).padStart(2, "0")}</p>
                  <div className="mt-3">
                    <Schedule businesses={top.slice(1)} start={2} />
                  </div>
                </div>
              )}
            </div>
          </Section>
        </Band>
      )}

      {cities.length > 0 && (
        <Band className="py-20">
          <Section title="Pick a city to survey" kicker="Sheet 04: Cities" id="cities" action={{ href: "/cities", label: `All ${formatCount(cities.length)} cities` }}>
            <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {cities.slice(0, 8).map((c) => (
                <li key={c.slug}>
                  <CityCard city={c} />
                </li>
              ))}
            </ul>
          </Section>
        </Band>
      )}

      {quoted.length > 0 && (
        <div className="bg-grid-light border-y border-ink/15 py-20">
          <div className="mx-auto max-w-6xl px-4">
            <Section title="Field notes from customers" kicker="Sheet 05: In their words" id="quotes">
              <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {quoted.map((b, i) => (
                  <li key={b.id}>
                    <FieldNote business={b} n={i + 1} />
                  </li>
                ))}
              </ul>
            </Section>
          </div>
        </div>
      )}

      <Band dark className="py-20">
        <Section title="How the survey works" kicker="Sheet 06: Method" id="how" dark>
          <ol className="grid grid-cols-1 border border-cyan/50 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="border-cyan/40 p-7 not-last:border-b md:not-last:border-r md:not-last:border-b-0">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs tracking-[0.16em] text-cyan uppercase">Step {String(i + 1).padStart(2, "0")}</span>
                  <span className="flex size-11 items-center justify-center rounded-full border border-cyan text-cyan">
                    <s.icon className="size-5" />
                  </span>
                </div>
                <p className="mt-6 text-2xl font-bold">{s.title}</p>
                <p className="mt-2 text-white/85">{s.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-white/80">
            The exact formula is on{" "}
            <Link href="/about#rankings" className="font-semibold text-cyan underline underline-offset-4 hover:text-white">
              the method page
            </Link>
            .
          </p>
        </Section>
      </Band>

      <Band className="py-20">
        <div className="space-y-20">
          {popular.length > 8 && (
            <section aria-labelledby="more-categories">
              <SheetLabel>Sheet 07: Index</SheetLabel>
              <h2 id="more-categories" className="mt-2 text-2xl">
                More in the index
              </h2>
              <ul className="mt-5 flex flex-wrap gap-2">
                {popular.slice(8, 28).map((c) => (
                  <li key={c.slug}>
                    <Link href={categoryHref(c.name)} className={pill()}>
                      {c.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link href="/categories" className={pill(true)}>
                    Full index →
                  </Link>
                </li>
              </ul>
            </section>
          )}
          <ClaimBanner />
        </div>
      </Band>
    </>
  );
}

// Survey points on the compass drawing, in SVG units (600×600), each with a label box placed on large screens.
const POINTS = [
  { x: 170, y: 175, leader: "M170 175V94", box: "top-[2%] left-0" },
  { x: 445, y: 255, leader: "M445 255v66", box: "top-[54%] right-0" },
  { x: 215, y: 440, leader: "M215 440v80", box: "bottom-0 left-0" },
];
const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
const diagonals = ["378,222 308.5,308.5 291.5,291.5", "378,378 308.5,291.5 291.5,308.5", "222,378 308.5,308.5 291.5,291.5", "222,222 308.5,291.5 291.5,308.5"];

// Hero line art: a compass rose with range rings, plotting the top-ranked businesses as survey points A, B, C.
function SurveyDrawing({ businesses }: { businesses: Business[] }) {
  return (
    <figure className="mx-auto w-full max-w-sm lg:max-w-[34rem]">
      <div className="relative aspect-square">
        <svg viewBox="0 0 600 600" aria-hidden className="absolute inset-0 size-full text-cyan">
          <g fill="none" stroke="currentColor">
            <circle cx="300" cy="300" r="270" strokeWidth="1.5" />
            <circle cx="300" cy="300" r="250" strokeWidth="0.75" />
            {ticks.map((d) => {
              const a = (d * Math.PI) / 180;
              const r1 = d % 30 === 0 ? 236 : 258;
              return (
                <line
                  key={d}
                  x1={300 + r1 * Math.sin(a)}
                  y1={300 - r1 * Math.cos(a)}
                  x2={300 + 270 * Math.sin(a)}
                  y2={300 - 270 * Math.cos(a)}
                  strokeWidth={d % 30 === 0 ? 1.5 : 0.75}
                />
              );
            })}
            <g strokeDasharray="4 7" opacity=".55">
              <circle cx="300" cy="300" r="190" />
              <circle cx="300" cy="300" r="120" />
              <circle cx="300" cy="300" r="55" />
              <path d="M300 25v550M25 300h550" />
            </g>
            <path d="M109 109l382 382M491 109 109 491" strokeWidth="0.5" opacity=".35" />
          </g>
          <g fill="var(--blueprint)" stroke="currentColor" strokeWidth="1.2">
            {diagonals.map((p) => (
              <polygon key={p} points={p} opacity=".85" />
            ))}
            <path d="M300 500 322 300h-44Z" />
            <path d="M500 300 300 322v-44Z" />
            <path d="M100 300 300 278v44Z" />
          </g>
          <path d="M300 100 322 300h-44Z" fill="var(--signal)" />
          <circle cx="300" cy="300" r="11" fill="var(--blueprint)" stroke="#fff" strokeWidth="2" />
          <g fill="currentColor" className="font-mono" fontSize="18" textAnchor="middle">
            <text x="300" y="19">N</text>
            <text x="590" y="306">E</text>
            <text x="300" y="598">S</text>
            <text x="10" y="306">W</text>
          </g>
          {businesses.map((b, i) => {
            const p = POINTS[i];
            return (
              <g key={b.id}>
                <path d={p.leader} stroke="#fff" strokeWidth="1" className="max-lg:hidden" />
                <circle cx={p.x} cy={p.y} r="10" fill="var(--blueprint)" stroke="var(--signal)" strokeWidth="2" />
                <path d={`M${p.x - 18} ${p.y}h36M${p.x} ${p.y - 18}v36`} stroke="var(--signal)" strokeWidth="1.2" />
                <text x={p.x + 16} y={p.y - 12} fill="#fff" fontSize="18" className="font-mono">
                  {"ABC"[i]}
                </text>
              </g>
            );
          })}
        </svg>
        {businesses.map((b, i) => (
          <Link
            key={b.id}
            href={businessPath(b)}
            className={cn("absolute hidden w-[44%] border border-cyan/70 bg-blueprint-deep/95 px-3 py-2 hover:border-signal lg:block", POINTS[i].box)}
          >
            <span className="block font-mono text-[10px] tracking-[0.16em] text-cyan uppercase">Point {"ABC"[i]} · Rank {i + 1}</span>
            <span className="block truncate text-sm font-bold">{b.name}</span>
            <span className="block truncate text-xs text-white/80">
              {b.rating !== null ? `${b.rating.toFixed(1)} ★ · ` : ""}
              {b.city.name}
            </span>
          </Link>
        ))}
      </div>
      {businesses.length > 0 && (
        <figcaption className="mt-5 lg:hidden">
          <p className="font-mono text-[10px] tracking-[0.16em] text-cyan uppercase">Legend · Top-ranked points</p>
          <ol className="mt-2 divide-y divide-cyan/25 border-y border-cyan/40">
            {businesses.map((b, i) => (
              <li key={b.id}>
                <Link href={businessPath(b)} className="flex items-center gap-3 py-2.5 hover:bg-white/5">
                  <span className="font-mono text-sm text-signal">{"ABC"[i]}</span>
                  <span className="min-w-0 flex-1 truncate font-semibold">{b.name}</span>
                  <span className="shrink-0 font-mono text-xs text-white/80">{b.rating !== null ? `${b.rating.toFixed(1)} ★` : b.city.name}</span>
                </Link>
              </li>
            ))}
          </ol>
        </figcaption>
      )}
    </figure>
  );
}

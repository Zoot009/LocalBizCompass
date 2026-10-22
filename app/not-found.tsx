import Link from "next/link";
import { Band, SheetLabel } from "@/components/drafting";
import { SearchForm } from "@/components/search-form";
import { getCities } from "@/lib/data";
import { cityLabel, pill } from "@/lib/utils";

export default async function NotFound() {
  const cities = (await getCities()).slice(0, 6);
  return (
    <Band dark className="border-b border-cyan/40 py-16 sm:py-24">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <svg viewBox="0 0 200 200" aria-hidden className="size-40 text-cyan">
          <circle cx="100" cy="100" r="90" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="100" cy="100" r="60" fill="none" stroke="currentColor" strokeDasharray="3 6" opacity=".6" />
          <path d="M100 4v24M100 172v24M4 100h24M172 100h24" stroke="currentColor" strokeWidth="1.5" />
          <g transform="rotate(118 100 100)">
            <path d="M100 30 110 100H90Z" fill="var(--signal)" />
            <path d="M100 170 90 100h20Z" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </g>
          <circle cx="100" cy="100" r="6" fill="var(--blueprint)" stroke="#fff" strokeWidth="2" />
          <text x="100" y="24" textAnchor="middle" fontSize="14" fill="currentColor" className="font-mono">
            ?
          </text>
        </svg>
        <SheetLabel dark className="mt-8">
          Error 404 · Point not on the plan
        </SheetLabel>
        <h1 className="mt-3 text-4xl sm:text-5xl">This page is off the grid</h1>
        <p className="mt-4 text-white/85">The address may have changed, or the business is no longer listed. Take a new bearing from here.</p>
        <div className="mt-8 w-full text-left">
          <SearchForm />
        </div>
        <ul className="mt-8 flex flex-wrap justify-center gap-2">
          <li>
            <Link href="/" className="inline-flex border border-signal bg-signal px-3 py-1.5 font-mono text-[13px] font-medium text-ink hover:bg-signal-dark">
              Home
            </Link>
          </li>
          <li>
            <Link href="/categories" className={pill()}>
              Categories
            </Link>
          </li>
          {cities.map((c) => (
            <li key={c.slug}>
              <Link href={`/${c.slug}`} className={pill()}>
                {cityLabel(c, cities)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Band>
  );
}

import { Search } from "lucide-react";
import Link from "next/link";
import { CompassMark } from "@/components/drafting";
import { ExploreMenu, type MenuGroup, MobileMenu } from "@/components/menus";
import { getCities, getGroups } from "@/lib/data";
import { cityLabel, cn, signalButton } from "@/lib/utils";

export function Logo({ dark, className }: { dark?: boolean; className?: string }) {
  return (
    <Link href="/" className={cn("flex min-w-0 items-center gap-2 text-xl font-extrabold tracking-tight", className)}>
      <CompassMark className={cn("size-9 shrink-0", dark ? "text-cyan" : "text-blueprint")} />
      <span className="truncate">
        LocalBiz<span className={dark ? "text-signal" : "text-signal-text"}>Compass</span>
      </span>
    </Link>
  );
}

const links = [
  { href: "/cities", label: "Cities" },
  { href: "/for-businesses", label: "For businesses" },
  { href: "/write-a-review", label: "Write a review" },
];

// A blue legend strip that scrolls away, then a white bar with a scale ruler along its bottom edge.
export async function SiteHeader() {
  const [allGroups, allCities] = await Promise.all([getGroups(), getCities()]);
  const groups: MenuGroup[] = allGroups
    .map((g) => ({
      name: g.name,
      slug: g.slug,
      icon: g.icon,
      categories: g.categories.filter((c) => c.total > 0).map(({ slug, name }) => ({ slug, name })),
    }))
    .filter((g) => g.categories.length > 0);
  const top = allCities.slice(0, 8);
  const cities = [...top.map((c) => ({ href: `/${c.slug}`, label: cityLabel(c, top) })), { href: "/cities", label: "All cities" }];

  return (
    <>
      <div className="bg-blueprint-deep text-cyan">
        <p className="mx-auto max-w-6xl truncate px-4 py-1.5 font-mono text-[11px] tracking-[0.14em] uppercase">
          Free local business directory<span className="max-sm:hidden"> · Ranked by rating × review count · No paid placement</span>
        </p>
      </div>
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4">
          <MobileMenu links={[{ href: "/search", label: "Search" }, { href: "/categories", label: "All categories" }, ...links, { href: "/add-a-business", label: "Add a business" }]} cities={cities} groups={groups} />
          <Logo />
          <nav aria-label="Main" className="ml-6 hidden items-center lg:flex">
            <ExploreMenu groups={groups} />
            {links.map((l) => (
              <Link key={l.href} href={l.href} className="px-3.5 py-2 font-semibold whitespace-nowrap hover:text-blueprint hover:underline hover:decoration-signal hover:decoration-2 hover:underline-offset-8">
                {l.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/search"
            aria-label="Search"
            className="ml-auto flex size-11 shrink-0 items-center justify-center gap-2 border border-ink/20 font-mono text-sm hover:border-blueprint hover:text-blueprint xl:w-auto xl:px-4"
          >
            <Search className="size-4" /> <span className="hidden xl:inline">Search</span>
          </Link>
          <Link href="/add-a-business" className={cn(signalButton, "hidden py-2.5 whitespace-nowrap sm:inline-flex")}>
            Add a business
          </Link>
        </div>
        <div aria-hidden className="ruler h-2 border-b border-ink/30 text-ink/30" />
      </header>
    </>
  );
}

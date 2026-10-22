import Link from "next/link";
import { Logo } from "@/components/site-header";
import { getCategories, getCities } from "@/lib/data";
import { SITE_NAME } from "@/lib/site";
import { categoryHref, cityLabel } from "@/lib/utils";

// The footer is the drawing's title block: link columns in ruled cells, then the legend row.
export async function SiteFooter() {
  const [cities, categories] = await Promise.all([getCities(), getCategories()]);
  const topCities = cities.slice(0, 6);
  const columns = [
    {
      title: "Explore",
      links: [
        { href: "/categories", label: "All categories" },
        { href: "/cities", label: "All cities" },
        { href: "/search", label: "Search" },
      ],
    },
    { title: "Cities", links: topCities.map((c) => ({ href: `/${c.slug}`, label: cityLabel(c, topCities) })) },
    {
      title: "Most listed",
      links: categories
        .filter((c) => c.total > 0)
        .sort((a, b) => b.total - a.total)
        .slice(0, 6)
        .map((c) => ({ href: categoryHref(c.name), label: c.name })),
    },
    {
      title: "Businesses",
      links: [
        { href: "/for-businesses", label: "Why list here" },
        { href: "/claim", label: "Claim your page" },
        { href: "/add-a-business", label: "Add a business" },
        { href: "/suggest-an-edit", label: "Fix a listing" },
      ],
    },
    {
      title: SITE_NAME,
      links: [
        { href: "/about", label: "About" },
        { href: "/about#rankings", label: "How we rank" },
        { href: "/about#guidelines", label: "Review rules" },
        { href: "/about#contact", label: "Contact" },
      ],
    },
  ].filter((col) => col.links.length > 0);
  const legend = [
    ["Project", `${SITE_NAME} directory`],
    ["Ranking", "Rating weighed by review count"],
    ["Paid placement", "None, on any page"],
    ["Revision", `© ${new Date().getFullYear()}`],
  ];

  return (
    <footer className="bg-grid pt-14 pb-6 text-white">
      <div className="mx-auto max-w-6xl px-4">
        <div className="border border-cyan/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(5,1fr)]">
            <div className="border-b border-cyan/30 p-5 sm:col-span-2 lg:col-span-1 lg:border-r lg:border-b-0">
              <Logo dark />
              <p className="mt-3 max-w-xs text-sm text-white/80">
                Local businesses, surveyed city by city and ranked by the people who used them. Free to search, free to list.
              </p>
            </div>
            {columns.map((col) => (
              <div key={col.title} className="border-b border-cyan/30 p-5 sm:even:border-r lg:border-r lg:border-b-0 lg:last:border-r-0">
                <p className="font-mono text-[11px] tracking-[0.16em] text-cyan uppercase">{col.title}</p>
                <ul className="mt-3 space-y-2 text-sm">
                  {col.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-white/85 hover:text-white hover:underline hover:decoration-signal hover:underline-offset-4">
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <dl className="grid grid-cols-2 border-t border-cyan/50 lg:grid-cols-4">
            {legend.map(([k, v], i) => (
              <div key={k} className={`border-cyan/30 px-5 py-3 ${i % 2 === 0 ? "border-r" : ""} ${i < 2 ? "max-lg:border-b" : ""} lg:border-r lg:last:border-r-0`}>
                <dt className="font-mono text-[10px] tracking-[0.16em] text-cyan uppercase">{k}</dt>
                <dd className="mt-0.5 text-sm text-white/90">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <p className="mt-4 text-xs text-white/70">
          Ratings come from customers, and every business runs its own service. Spotted something off? Every business page has a &ldquo;Fix this
          listing&rdquo; link.
        </p>
      </div>
    </footer>
  );
}

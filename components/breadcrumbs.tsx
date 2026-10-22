import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { absoluteUrl } from "@/lib/site";
import { cn } from "@/lib/utils";

type Crumb = { name: string; href: string };

// Visible trail as a mono drawing path, plus BreadcrumbList structured data. "Home" is added automatically.
export function Breadcrumbs({ items, dark }: { items: Crumb[]; dark?: boolean }) {
  const all = [{ name: "Home", href: "/" }, ...items];
  return (
    <nav aria-label="Breadcrumb" className="font-mono text-xs tracking-wide">
      <ol className={cn("flex flex-wrap items-center gap-x-1.5 gap-y-1", dark ? "text-cyan" : "text-muted-foreground")}>
        {all.map((c, i) => (
          <li key={c.href} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <span aria-hidden>/</span>}
            {i === all.length - 1 ? (
              <span aria-current="page" className={cn("truncate", dark ? "text-white" : "text-ink")}>
                {c.name}
              </span>
            ) : (
              <Link href={c.href} className={cn("underline-offset-4 hover:underline", dark ? "hover:text-white" : "hover:text-blueprint")}>
                {c.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
      <JsonLd
        data={{
          "@type": "BreadcrumbList",
          itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: absoluteUrl(c.href) })),
        }}
      />
    </nav>
  );
}

"use client";

import { ChevronDown, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CategoryIcon } from "@/components/category-icon";
import { categoryHref, cn } from "@/lib/utils";

export type MenuGroup = { name: string; slug: string; icon: string; categories: { slug: string; name: string }[] };
type NavLink = { href: string; label: string };

const pad = (n: number) => String(n).padStart(2, "0");

// Closes on Escape or a click outside `ref` while open.
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    const onClick = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && close();
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [open, close]);
  return ref;
}

// "Categories" button opening a category index sheet.
export function ExploreMenu({ groups }: { groups: MenuGroup[] }) {
  const [open, setOpen] = useState(false);
  const ref = useDismiss(open, () => setOpen(false));
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="explore-panel"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1 px-3.5 py-2 font-semibold hover:text-blueprint aria-expanded:text-blueprint"
      >
        Categories <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div id="explore-panel" className="absolute top-full left-0 z-50 mt-4 w-[52rem] border border-ink bg-popover shadow-[0_24px_48px_-24px_rgb(11_34_64/0.45)]">
          <p className="border-b border-ink/15 bg-tint px-5 py-2 font-mono text-[11px] tracking-[0.16em] text-muted-foreground uppercase">Category index</p>
          <div className="grid grid-cols-4 gap-x-6 gap-y-5 p-5">
            {groups.slice(0, 12).map((g, i) => (
              <div key={g.slug}>
                <Link href={`/categories#${g.slug}`} onClick={() => setOpen(false)} className="flex items-center gap-2 font-bold hover:text-blueprint">
                  <span className="font-mono text-[11px] font-medium text-signal-text">{pad(i + 1)}</span>
                  <CategoryIcon name={g.icon} className="size-4 text-blueprint" /> {g.name}
                </Link>
                <ul className="mt-1.5 space-y-0.5 border-l border-ink/15 pl-3 text-sm">
                  {g.categories.slice(0, 3).map((c) => (
                    <li key={c.slug}>
                      <Link href={categoryHref(c.name)} onClick={() => setOpen(false)} className="block py-0.5 text-muted-foreground hover:text-blueprint">
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <Link href="/categories" onClick={() => setOpen(false)} className="block border-t border-ink/15 px-5 py-3 font-mono text-sm font-medium text-blueprint hover:bg-tint">
            See every category →
          </Link>
        </div>
      )}
    </div>
  );
}

// Small screens: a sheet under the header with the main links, cities and category groups.
export function MobileMenu({ links, cities, groups }: { links: NavLink[]; cities: NavLink[]; groups: MenuGroup[] }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
        className="flex size-10 items-center justify-center border border-ink/20 text-blueprint"
      >
        {open ? <X className="size-5" /> : <Menu className="size-5" />}
      </button>
      <div id="mobile-menu" hidden={!open} className="absolute inset-x-0 top-full z-50 max-h-[calc(100dvh-7rem)] overflow-y-auto border-b border-ink bg-popover px-4 pt-3 pb-8">
        <ul className="divide-y divide-ink/10 font-semibold">
          {links.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={close} className="block py-3 hover:text-blueprint">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 font-mono text-[11px] tracking-[0.16em] text-signal-text uppercase">Cities</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {cities.map((l) => (
            <li key={l.href}>
              <Link href={l.href} onClick={close} className="block border border-ink/20 px-3 py-1.5 text-sm font-semibold">
                {l.label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-6 font-mono text-[11px] tracking-[0.16em] text-signal-text uppercase">Category groups</p>
        <ul className="mt-2 grid grid-cols-1 gap-x-4 min-[400px]:grid-cols-2">
          {groups.map((g) => (
            <li key={g.slug}>
              <Link href={`/categories#${g.slug}`} onClick={close} className="flex items-center gap-2 py-2 text-sm font-semibold hover:text-blueprint">
                <CategoryIcon name={g.icon} className="size-4 shrink-0 text-blueprint" /> {g.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

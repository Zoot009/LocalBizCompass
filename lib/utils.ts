export { cn } from "cn"
import { cn } from "cn"

export const inputClass =
  "w-full border border-input bg-white px-3.5 py-3 text-[15px] outline-none transition-colors placeholder:text-muted-foreground focus:border-blueprint focus:ring-2 focus:ring-signal/50 aria-invalid:border-destructive"

// Square mono chip link; `active` fills it with drafting blue.
export const pill = (active = false) =>
  cn(
    "inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[13px] font-medium transition-colors",
    active ? "border-blueprint bg-blueprint text-white" : "border-ink/20 bg-white text-ink hover:border-blueprint hover:text-blueprint",
  )

// Mono micro-label above a value in a title-block cell.
export const cellLabel = "block font-mono text-[10px] font-medium tracking-[0.16em] text-muted-foreground uppercase"

// Safety-orange action button (ink text: white on this orange fails contrast).
export const signalButton =
  "inline-flex items-center justify-center gap-2 bg-signal px-5 py-3 font-bold text-ink transition-colors hover:bg-signal-dark disabled:opacity-60"

// Category links in menus and tiles open search, which covers every city.
export const categoryHref = (name: string) => `/search?q=${encodeURIComponent(name)}`

// City link text: "Santiago, Chile" when another city in the same list shares the name.
export const cityLabel = (city: { name: string; country: string }, list: { name: string }[]) =>
  list.filter((c) => c.name === city.name).length > 1 ? `${city.name}, ${city.country}` : city.name

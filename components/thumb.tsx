import { cn } from "@/lib/utils";

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter((w) => /^[a-z0-9]/i.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");

// A business photo, or a hatched drawing panel with its initials. `src` is already http(s)-only (lib/data.ts).
export function Thumb({ name, src, className }: { name: string; src?: string | null; className?: string }) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element -- scraped hosts are unknown, so next/image can't allowlist them
    return <img src={src} alt="" loading="lazy" referrerPolicy="no-referrer" className={cn("shrink-0 bg-muted object-cover", className)} />;
  }
  return (
    <div aria-hidden className={cn("hatch flex shrink-0 items-center justify-center font-mono font-medium tracking-wider text-cyan", className)}>
      {initials(name)}
    </div>
  );
}

// A cover photo printed like a cyanotype over the grid paper behind it; full colour on hover.
export function Cyanotype({ src }: { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- cover photos are business photos on unknown hosts
    <img
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      className="absolute inset-0 size-full object-cover opacity-80 mix-blend-luminosity grayscale transition duration-500 group-hover:opacity-100 group-hover:mix-blend-normal group-hover:grayscale-0"
    />
  );
}

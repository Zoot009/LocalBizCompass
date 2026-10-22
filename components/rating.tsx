import { Star } from "lucide-react";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/utils";

const row = (className: string) =>
  [1, 2, 3, 4, 5].map((i) => <Star key={i} className={cn("shrink-0 fill-current stroke-none", className)} />);

// Five stars filled to the exact value, in safety orange.
export function Stars({ value, dark, className = "size-4" }: { value: number; dark?: boolean; className?: string }) {
  const width = `${(Math.min(5, Math.max(0, value)) / 5) * 100}%`;
  return (
    <span aria-hidden className={cn("relative inline-flex shrink-0", dark ? "text-white/25" : "text-ink/15")}>
      {row(className)}
      <span className="absolute inset-y-0 left-0 flex overflow-hidden text-signal" style={{ width }}>
        {row(className)}
      </span>
    </span>
  );
}

// "4.8 ★★★★★ 1,203 reviews" on one line; "New" when nobody has rated yet.
export function RatingPill({ rating, count, dark, className }: { rating: number | null; count: number; dark?: boolean; className?: string }) {
  if (rating === null) {
    return (
      <span className={cn("inline-flex border px-1.5 py-0.5 font-mono text-[11px] font-medium tracking-wider uppercase", dark ? "border-cyan/50 text-cyan" : "border-ink/25 text-muted-foreground", className)}>
        Not yet rated
      </span>
    );
  }
  return (
    <span className={cn("inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm", className)}>
      <span className="font-mono font-semibold">
        {rating.toFixed(1)}
        <span className="sr-only"> out of 5</span>
      </span>
      <Stars value={rating} dark={dark} className="size-3.5" />
      {count > 0 && <span className={dark ? "text-white/80" : "text-muted-foreground"}>{formatCount(count)} reviews</span>}
    </span>
  );
}

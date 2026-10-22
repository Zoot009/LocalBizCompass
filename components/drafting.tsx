import { cn } from "@/lib/utils";

// Line-art pieces of the drawing-sheet look. All decorative, all inline SVG or CSS.

// Compass-rose logo mark: north point in safety orange, the rest in the current colour.
export function CompassMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden className={className}>
      <circle cx="20" cy="20" r="14.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M20 1.5v6M20 32.5v6M1.5 20h6M32.5 20h6" stroke="currentColor" strokeWidth="1.5" />
      <path d="M20 4 23.4 20h-6.8Z" fill="var(--signal)" />
      <path d="M20 36 16.6 20h6.8Z" fill="currentColor" />
      <path d="M36 20 20 23.4v-6.8ZM4 20l16-3.4v6.8Z" fill="currentColor" opacity=".4" />
      <circle cx="20" cy="20" r="2.2" fill="var(--background)" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

// Mono sheet label, e.g. "Sheet 02: Categories", with a short leader line in front.
export function SheetLabel({ children, dark, className }: { children: React.ReactNode; dark?: boolean; className?: string }) {
  return (
    <p className={cn("flex items-center gap-2.5 font-mono text-xs font-medium tracking-[0.14em] uppercase", dark ? "text-cyan" : "text-signal-text", className)}>
      <span aria-hidden className="h-px w-6 bg-current" />
      {children}
    </p>
  );
}

const Cross = ({ className }: { className: string }) => (
  <svg viewBox="0 0 16 16" className={cn("absolute size-4", className)}>
    <circle cx="8" cy="8" r="3.5" fill="none" stroke="currentColor" />
    <path d="M8 0v16M0 8h16" stroke="currentColor" />
  </svg>
);

// Registration crosshairs in the four corners of the nearest positioned parent.
export function RegMarks({ className }: { className?: string }) {
  return (
    <span aria-hidden className={cn("pointer-events-none absolute inset-1.5", className)}>
      <Cross className="top-0 left-0" />
      <Cross className="top-0 right-0" />
      <Cross className="bottom-0 left-0" />
      <Cross className="right-0 bottom-0" />
    </span>
  );
}

// Architectural dimension line with oblique ticks: /——— label ———/. Fills its container.
export function Dimension({ label, vertical, className }: { label?: React.ReactNode; vertical?: boolean; className?: string }) {
  const line = vertical ? "w-px flex-1 bg-current" : "h-px flex-1 bg-current";
  const tick = "h-3.5 w-px shrink-0 rotate-45 bg-current";
  return (
    <div className={cn("flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] uppercase", vertical && "flex-col", className)}>
      <span aria-hidden className={tick} />
      <span aria-hidden className={line} />
      {label && <span className={cn("shrink-0", vertical && "rotate-180 [writing-mode:vertical-rl]")}>{label}</span>}
      <span aria-hidden className={line} />
      <span aria-hidden className={tick} />
    </div>
  );
}

// Full-width band: grid-paper blue when dark, crisp white otherwise.
export function Band({ dark, className, children }: { dark?: boolean; className?: string; children: React.ReactNode }) {
  return (
    <div className={cn(dark ? "bg-grid text-white" : "bg-background", className)}>
      <div className="mx-auto max-w-6xl px-4">{children}</div>
    </div>
  );
}

export const pad = (n: number) => String(n).padStart(2, "0");

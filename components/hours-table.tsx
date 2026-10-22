"use client";

import { useSyncExternalStore } from "react";
import { DAYS } from "@/lib/hours";
import { cn } from "@/lib/utils";

const noop = () => () => {};

// A ruled schedule, one row per day; today is marked once the browser knows what day it is.
export function HoursTable({ hours }: { hours: [day: string, hours: string][] }) {
  const today = useSyncExternalStore(noop, () => DAYS[new Date().getDay()], () => null);
  return (
    <ul className="divide-y divide-ink/15 border border-ink/30 text-sm">
      {hours.map(([day, time]) => {
        const isToday = day === today;
        return (
          <li
            key={day}
            aria-current={isToday ? "date" : undefined}
            className={cn("flex items-center justify-between gap-4 border-l-4 px-4 py-2", isToday ? "border-l-signal bg-tint font-bold" : "border-l-transparent")}
          >
            <span className="font-mono text-xs tracking-[0.14em] uppercase">
              {day.slice(0, 3)}
              <span className="sr-only">{day.slice(3)}</span>
              {isToday && " · today"}
            </span>
            <span className={cn("text-right", !isToday && /closed/i.test(time) && "text-muted-foreground")}>{time}</span>
          </li>
        );
      })}
    </ul>
  );
}

"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/products";
import { cn } from "@/lib/utils";

type Day = { date: string; sales: number; orders: number };

const label = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** A round step that splits the axis into at most four parts. */
function axisStep(max: number) {
  const rough = Math.max(max, 1) / 4;
  const power = 10 ** Math.floor(Math.log10(rough));
  return Math.max(1, [1, 2, 5, 10].find((n) => n * power >= rough)! * power);
}

export function SalesChart({ days }: { days: Day[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = Math.max(...days.map((day) => day.sales));
  const step = axisStep(max);
  const top = Math.max(step, Math.ceil(max / step) * step);
  const ticks = Array.from({ length: Math.round(top / step) + 1 }, (_, index) => index * step);
  const day = active === null ? null : days[active];

  const onKeyDown = (event: React.KeyboardEvent) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!move) return;
    event.preventDefault();
    setActive((current) => Math.min(days.length - 1, Math.max(0, (current ?? days.length - 1) + move)));
  };

  return (
    <div>
      <div
        role="group"
        tabIndex={0}
        aria-label="Sales per day. Use the left and right arrow keys to read each day."
        onKeyDown={onKeyDown}
        onFocus={(event) => event.target.matches(":focus-visible") && setActive(days.length - 1)}
        onBlur={() => setActive(null)}
        onPointerLeave={() => setActive(null)}
        className="relative h-56 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        {ticks.map((tick) => (
          <div key={tick} className="absolute right-0 left-0 flex -translate-y-1/2 items-center gap-2" style={{ top: `${(1 - tick / top) * 88 + 4}%` }}>
            <span className="w-10 text-right text-xs text-muted-foreground tabular-nums">{tick.toLocaleString("en-US", { notation: "compact" })}</span>
            <span className="h-px flex-1 bg-[#e4ebe6] dark:bg-border" />
          </div>
        ))}
        <div className="absolute top-[4%] right-0 bottom-[8%] left-12 flex">
          {days.map(({ date, sales }, index) => (
            <div
              key={date}
              onPointerEnter={() => setActive(index)}
              onPointerDown={() => setActive(index)}
              className="flex h-full flex-1 items-end justify-center px-px"
            >
              <div
                className={cn("w-full max-w-6 rounded-t bg-[#3f9130] dark:bg-[#58ad47] transition-opacity", active !== null && active !== index && "opacity-50")}
                style={{ height: `${(sales / top) * 100}%`, minHeight: sales ? 2 : 0 }}
              />
            </div>
          ))}
          {day && active !== null && (
            <div
              role="status"
              className="pointer-events-none absolute top-0 z-10 rounded-lg border bg-card px-3 py-2 text-xs whitespace-nowrap shadow-md"
              style={
                active < days.length / 2
                  ? { left: `${((active + 1) / days.length) * 100}%` }
                  : { right: `${(1 - active / days.length) * 100}%` }
              }
            >
              <p className="text-sm font-bold">{formatPrice(day.sales)}</p>
              <p className="text-muted-foreground">
                {label(day.date)}, {day.orders} {day.orders === 1 ? "order" : "orders"}
              </p>
            </div>
          )}
        </div>
      </div>
      <div className="flex pl-12 text-xs text-muted-foreground" aria-hidden="true">
        {days.map(({ date }, index) => (
          <span key={date} className="relative h-4 flex-1">
            {index % 7 === 1 && <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{label(date)}</span>}
          </span>
        ))}
      </div>
      <details className="mt-4 text-sm">
        <summary className="w-fit cursor-pointer font-medium">Show as a table</summary>
        <div className="mt-3 max-h-64 overflow-y-auto">
          <table className="w-full text-left tabular-nums">
            <thead className="sticky top-0 bg-card">
              <tr>
                <th className="py-1 font-medium">Day</th>
                <th className="py-1 text-right font-medium">Orders</th>
                <th className="py-1 text-right font-medium">Sales</th>
              </tr>
            </thead>
            <tbody>
              {[...days].reverse().map(({ date, orders, sales }) => (
                <tr key={date} className="border-t">
                  <td className="py-1">{label(date)}</td>
                  <td className="py-1 text-right">{orders}</td>
                  <td className="py-1 text-right">{formatPrice(sales)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

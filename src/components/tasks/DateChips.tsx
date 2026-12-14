"use client";

import { toISODate } from "@/lib/dates";
import { cx } from "@/components/ui/primitives";

const plus = (n: number) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return toISODate(d);
};

/** One-tap date shortcuts under a date input. */
export function DateChips({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const opts = [
    { label: "Today", v: plus(0) },
    { label: "Tomorrow", v: plus(1) },
    { label: "Next week", v: plus(7) },
  ];
  return (
    <div className="rail mt-2 flex gap-1.5 overflow-x-auto">
      {opts.map((o) => (
        <button
          key={o.label}
          type="button"
          onClick={() => onChange(o.v)}
          className={cx(
            "h-9 shrink-0 rounded-full px-3 text-[13px] font-medium transition-transform active:scale-95",
            value === o.v ? "bg-fg text-canvas" : "bg-fill text-muted hover:text-fg",
          )}
        >
          {o.label}
        </button>
      ))}
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="h-9 shrink-0 rounded-full px-3 text-[13px] font-medium text-muted hover:text-fg active:scale-95"
        >
          Clear
        </button>
      )}
    </div>
  );
}

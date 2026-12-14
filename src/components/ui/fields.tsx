"use client";

import type { ReactNode } from "react";
import { cx } from "./primitives";

export const inputCls =
  "h-11 w-full rounded-lg border border-line bg-card px-3 text-sm outline-none placeholder:text-muted/70 focus:border-ring";
export const textareaCls =
  "w-full resize-none rounded-lg border border-line bg-card px-3 py-2.5 text-sm outline-none placeholder:text-muted/70 focus:border-ring";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: ReactNode }[];
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div>
      <span className="mb-1.5 block text-xs font-medium text-muted">{label}</span>
      <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-1 rounded-lg border border-line bg-subtle p-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={cx(
              "flex h-10 min-w-0 flex-1 items-center justify-center whitespace-nowrap rounded-md px-2 text-[13px] font-medium transition-colors md:h-8",
              value === o.value ? "border border-line bg-card text-fg" : "text-muted hover:text-fg",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export function Button({
  variant = "primary",
  className,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" }) {
  return (
    <button
      type="button"
      className={cx(
        "inline-flex h-11 items-center justify-center gap-1.5 rounded-lg px-4 text-sm font-medium transition-opacity disabled:opacity-40 md:h-9",
        variant === "primary" && "bg-fg text-canvas hover:opacity-90",
        variant === "ghost" && "border border-line bg-card text-fg hover:bg-subtle",
        variant === "danger" && "text-overdue hover:bg-subtle",
        className,
      )}
      {...rest}
    />
  );
}

"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cx } from "./primitives";

// 16px on mobile so iOS Safari never auto-zooms; 14px on desktop.
export const inputCls =
  "h-12 w-full rounded-xl border border-line-strong bg-card px-3.5 text-[16px] outline-none transition-[border-color,box-shadow] placeholder:text-faint focus:border-fg/30 focus:ring-4 focus:ring-fill-strong md:h-10 md:text-sm";
export const textareaCls =
  "w-full resize-none rounded-xl border border-line-strong bg-card px-3.5 py-3 text-[16px] leading-6 outline-none transition-[border-color,box-shadow] placeholder:text-faint focus:border-fg/30 focus:ring-4 focus:ring-fill-strong md:text-sm";

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-2 block text-[12px] font-medium text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-[12px] text-muted">{hint}</span>}
    </label>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <span className="mb-2 block text-[12px] font-medium text-muted">{children}</span>;
}

/** Tappable single-select chips — replaces native <select>. Wraps on narrow screens. */
export function ChipSelect<T extends string | null>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: ReactNode; tone?: string }[];
  onChange: (v: T) => void;
}) {
  return (
    <div role="radiogroup" aria-label={label}>
      <FieldLabel>{label}</FieldLabel>
      <div className="flex flex-wrap gap-1.5">
        {options.map((o) => {
          const active = o.value === value;
          return (
            <button
              key={String(o.value)}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(o.value)}
              className={cx(
                "flex min-h-10 max-w-full items-center gap-1.5 rounded-full px-3.5 text-[14px] font-medium transition-[background-color,color,transform] duration-200 active:scale-[0.96] md:min-h-9 md:text-[13px]",
                active ? "bg-fg text-canvas" : "bg-fill text-muted hover:text-fg",
              )}
            >
              <span className="truncate">{o.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Segmented control for short, fixed option sets. */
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
      <FieldLabel>{label}</FieldLabel>
      <div role="radiogroup" aria-label={label} className="grid auto-cols-fr grid-flow-col gap-1 rounded-xl bg-fill p-1">
        {options.map((o) => (
          <button
            key={o.value}
            type="button"
            role="radio"
            aria-checked={value === o.value}
            onClick={() => onChange(o.value)}
            className={cx(
              "flex h-10 min-w-0 items-center justify-center gap-1.5 rounded-[9px] px-1.5 text-[13px] font-medium transition-[background-color,color,box-shadow] duration-200 active:scale-[0.97] md:h-8",
              value === o.value ? "bg-elevated text-fg shadow-card ring-1 ring-line" : "text-muted hover:text-fg",
            )}
          >
            <span className="flex min-w-0 items-center gap-1.5 overflow-hidden whitespace-nowrap">{o.label}</span>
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
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "ghost" | "danger" | "plain" }) {
  return (
    <button
      type="button"
      className={cx(
        "inline-flex h-11 items-center justify-center gap-1.5 rounded-xl px-4 text-[15px] font-medium transition-[opacity,transform,background-color] duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-35 md:h-9 md:text-sm",
        variant === "primary" && "bg-fg text-canvas hover:opacity-90",
        variant === "ghost" && "bg-fill text-fg hover:bg-fill-strong",
        variant === "plain" && "text-muted hover:bg-fill hover:text-fg",
        variant === "danger" && "text-red hover:bg-red/10",
        className,
      )}
      {...rest}
    />
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex min-h-12 w-full items-center justify-between gap-3 rounded-xl bg-fill px-3.5 py-2 text-left active:scale-[0.99] md:min-h-10"
    >
      <span className="min-w-0">
        <span className="block text-[15px] md:text-sm">{label}</span>
        {hint && <span className="block text-[12px] text-muted">{hint}</span>}
      </span>
      <span
        className={cx(
          "relative h-[26px] w-[44px] shrink-0 rounded-full transition-colors duration-200",
          checked ? "bg-green" : "bg-fill-strong",
        )}
      >
        <span
          className={cx(
            "absolute top-[3px] h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.25)] transition-transform duration-300 ease-[var(--ease-ios)]",
            checked ? "translate-x-[21px]" : "translate-x-[3px]",
          )}
        />
      </span>
    </button>
  );
}

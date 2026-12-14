"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { Profile } from "@/types/db";

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

/** Initials badge tinted with the member's colour. */
export function Initials({ profile, size = "sm" }: { profile?: Profile; size?: "xs" | "sm" | "md" }) {
  const dims =
    size === "xs" ? "h-[18px] min-w-[18px] text-[9px]" : size === "sm" ? "h-5 min-w-5 text-[10px]" : "h-8 min-w-8 text-[11px]";
  if (!profile)
    return (
      <span
        className={cx(dims, "inline-flex shrink-0 items-center justify-center rounded-full border border-dashed border-line-strong px-1 text-faint")}
        title="Unassigned"
      >
        ?
      </span>
    );
  return (
    <span
      className={cx(
        dims,
        "inline-flex shrink-0 items-center justify-center rounded-full px-1 font-semibold tracking-wide text-[var(--c)] dark:text-[color-mix(in_srgb,var(--c)_55%,white)]",
      )}
      style={{ "--c": profile.color, backgroundColor: `color-mix(in srgb, ${profile.color} 16%, transparent)` } as React.CSSProperties}
      title={profile.name}
    >
      {profile.avatar_initials}
    </span>
  );
}

/**
 * Pill for rails and chip groups. The button is a 44px touch target; the
 * visible pill inside is a compact 34px.
 */
export function Pill({
  active,
  children,
  count,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean; count?: number }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cx("group flex h-11 shrink-0 items-center outline-none", className)}
      {...rest}
    >
      <span
        className={cx(
          "flex h-[34px] items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 text-[13px] font-medium transition-[background-color,color,transform] duration-200 ease-[var(--ease-ios)] group-active:scale-[0.96] group-focus-visible:ring-2 group-focus-visible:ring-ring",
          active ? "bg-fg text-canvas" : "bg-card text-muted shadow-card ring-1 ring-line ring-inset hover:text-fg",
        )}
      >
        {children}
        {count !== undefined && (
          <span className={cx("tabular-nums", active ? "text-canvas/60" : "text-faint")}>{count}</span>
        )}
      </span>
    </button>
  );
}

/** Edge-to-edge horizontally scrolling rail (never wraps, never overflows the page). */
export function Rail({
  children,
  className,
  bleed = "both",
}: {
  children: ReactNode;
  className?: string;
  /** Extend to the screen edge on mobile: both sides, or only the left (when something sits to the right). */
  bleed?: "both" | "left";
}) {
  return (
    <div
      className={cx(
        "rail flex min-w-0 flex-nowrap items-center gap-1.5 overflow-x-auto md:mx-0 md:px-0",
        bleed === "both" ? "-mx-4 px-4" : "-ml-4 pl-4 pr-1",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function SectionLabel({ children, count, right, tone }: { children: ReactNode; count?: number; right?: ReactNode; tone?: "amber" }) {
  return (
    <div className="mb-2 mt-6 flex items-center justify-between px-1">
      <h2
        className={cx(
          "flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider",
          tone === "amber" ? "text-amber" : "text-muted",
        )}
      >
        {children}
        {count !== undefined && <span className="tabular-nums text-faint">{count}</span>}
      </h2>
      {right}
    </div>
  );
}

/** Grouped container — rows inside are separated by inset hairlines (iOS Settings style). */
export function Group({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <ul className={cx("overflow-hidden rounded-2xl border border-line bg-card shadow-card", className)}>{children}</ul>
  );
}

export function EmptyState({ icon, title, hint, action }: { icon?: ReactNode; title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="anim-rise flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong px-6 py-14 text-center">
      {icon && (
        <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-fill text-muted">{icon}</div>
      )}
      <p className="text-[15px] font-medium tracking-[-0.01em]">{title}</p>
      {hint && <p className="mt-1 max-w-64 text-[13px] text-muted">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Desktop page title. On mobile the sticky header shows the title instead. */
export function PageTitle({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <header className={cx("items-end justify-between gap-3 md:mb-7 md:flex", right ? "mb-3 flex" : "hidden")}>
      <div className="hidden min-w-0 md:block">
        <h1 className="text-[22px] font-semibold tracking-[-0.025em]">{title}</h1>
        {subtitle && <p className="mt-0.5 text-[13px] tabular-nums text-muted">{subtitle}</p>}
      </div>
      {right && <div className="ml-auto flex items-center gap-2">{right}</div>}
    </header>
  );
}

export function ListSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="anim-shimmer h-[68px] rounded-2xl bg-fill" />
        ))}
      </div>
      <div className="overflow-hidden rounded-2xl border border-line bg-card">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 border-t border-line px-4 py-4 first:border-t-0">
            <div className="anim-shimmer h-5 w-5 rounded-full bg-fill-strong" />
            <div className="flex-1 space-y-2">
              <div className="anim-shimmer h-3 w-3/5 rounded bg-fill-strong" />
              <div className="anim-shimmer h-2.5 w-2/5 rounded bg-fill" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

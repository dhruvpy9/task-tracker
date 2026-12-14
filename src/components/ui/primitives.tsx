"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import type { Profile, TaskStatus } from "@/types/db";
import { STATUS_META } from "@/lib/status";

export function cx(...parts: (string | false | null | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export function StatusPill({ status, className }: { status: TaskStatus; className?: string }) {
  const m = STATUS_META[status];
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-medium",
        m.pill,
        className,
      )}
    >
      <span className={cx("h-1.5 w-1.5 rounded-full", m.dot)} />
      {m.label}
    </span>
  );
}

export function Avatar({ profile, size = "sm" }: { profile?: Profile; size?: "sm" | "md" }) {
  const dims = size === "sm" ? "h-5 w-5 text-[9px]" : "h-7 w-7 text-[11px]";
  if (!profile)
    return (
      <span
        className={cx(dims, "inline-flex shrink-0 items-center justify-center rounded-full border border-dashed border-line text-muted")}
        title="Unassigned"
      >
        –
      </span>
    );
  return (
    <span
      className={cx(dims, "inline-flex shrink-0 items-center justify-center rounded-full font-semibold")}
      style={{ backgroundColor: `${profile.color}1f`, color: profile.color }}
      title={profile.name}
    >
      {profile.avatar_initials}
    </span>
  );
}

/** Filter chip — 44px tall touch target with a compact visual. */
export function Chip({
  active,
  children,
  className,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      className={cx(
        "inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[13px] font-medium transition-colors md:h-9",
        active
          ? "bg-fg text-canvas"
          : "border border-line bg-card text-muted hover:text-fg",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function SectionHeader({ title, count, right }: { title: string; count?: number; right?: ReactNode }) {
  return (
    <div className="mb-2 mt-6 flex items-center justify-between px-1">
      <h2 className="text-xs font-medium uppercase tracking-wider text-muted">
        {title}
        {count !== undefined && <span className="ml-2 tabular-nums">{count}</span>}
      </h2>
      {right}
    </div>
  );
}

export function EmptyState({ icon, title, hint }: { icon?: ReactNode; title: string; hint?: string }) {
  return (
    <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-line px-6 py-12 text-center">
      {icon && <div className="mb-3 text-muted">{icon}</div>}
      <p className="text-sm font-medium">{title}</p>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function PageHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <header className="mb-5 flex items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {right}
    </header>
  );
}

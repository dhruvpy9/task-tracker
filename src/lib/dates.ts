/** All "today" logic runs in the viewer's local time zone. */

const pad = (n: number) => String(n).padStart(2, "0");

export function toISODate(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function todayISO(): string {
  return toISODate(new Date());
}

/** Parse a `YYYY-MM-DD` date column as a local date (not UTC). */
export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function addDays(d: Date, n: number): Date {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
}

/** Human label for a date column: Today / Tomorrow / Yesterday / Mon, Dec 15. */
export function formatDay(iso: string): string {
  const today = new Date();
  if (iso === toISODate(today)) return "Today";
  if (iso === toISODate(addDays(today, 1))) return "Tomorrow";
  if (iso === toISODate(addDays(today, -1))) return "Yesterday";
  const d = parseISODate(iso);
  const sameYear = d.getFullYear() === today.getFullYear();
  return d.toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(sameYear ? {} : { year: "numeric" }),
  });
}

export function formatTime(ts: string): string {
  return new Date(ts).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

/** Local calendar day of a timestamp. */
export function dayOf(ts: string): string {
  return toISODate(new Date(ts));
}

export function isOverdue(due: string | null, today = todayISO()): boolean {
  return !!due && due < today;
}

/** Bucket label for the Completed log. */
export function completedBucket(ts: string): string {
  const now = new Date();
  const day = dayOf(ts);
  if (day === toISODate(now)) return "Today";
  if (day === toISODate(addDays(now, -1))) return "Yesterday";
  // Start of week = Monday
  const weekStart = addDays(now, -((now.getDay() + 6) % 7));
  if (day >= toISODate(weekStart)) return "Earlier this week";
  return formatDay(day);
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

export const formatMoney = (n: number) => money.format(n);
export const formatHours = (minutes: number) => `${(minutes / 60).toFixed(minutes % 60 === 0 ? 0 : 1)} h`;

/** "2026-11-11" → "11 Nov" (date-only strings are treated as UTC to avoid off-by-one days). */
export function formatDay(date: string | null): string {
  if (!date) return "";
  const d = new Date(date.length === 10 ? `${date}T00:00:00Z` : date);
  return Number.isNaN(d.getTime()) ? "" : day.format(d);
}

export function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

export function daysAgoISO(n: number): string {
  return new Date(Date.now() - n * 86_400_000).toISOString().slice(0, 10);
}

/** Monday of the current week (UTC), as YYYY-MM-DD. */
export function weekStartISO(): string {
  const now = new Date();
  const dow = (now.getUTCDay() + 6) % 7; // 0 = Monday
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - dow)).toISOString().slice(0, 10);
}

export function isOverdue(due: string | null, status: string): boolean {
  return Boolean(due) && status !== "done" && due! < todayISO();
}

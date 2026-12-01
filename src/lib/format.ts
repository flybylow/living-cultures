export function makeSessionId(date = new Date()): string {
  return date.toISOString().replace(/[:.]/g, "-").slice(0, 19);
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));
}

export function sessionDisplayTitle(title: string, startedAt: string): string {
  const trimmed = title.trim();
  return trimmed || formatDateTime(startedAt);
}

export function isDateTitle(title: string, startedAt: string): boolean {
  const trimmed = title.trim();
  if (!trimmed) return true;
  return trimmed === formatDateTime(startedAt);
}

export function normalizeSessionTitle(title: string, startedAt: string): string {
  return isDateTitle(title, startedAt) ? "" : title.trim();
}

export function toDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function formatDayHeading(date: Date): string {
  const today = new Date();
  if (isSameDay(date, today)) return "Today";
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  if (isSameDay(date, yesterday)) return "Yesterday";
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeStyle: "short" }).format(
    new Date(iso),
  );
}

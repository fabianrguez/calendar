import { twMerge } from "tailwind-merge";

export const cn = (...classes: (string | undefined | false)[]) => twMerge(classes.filter(Boolean) as string[]);

const pad = (n: number) => String(n).padStart(2, "0");

/** Value for `<input type="date|datetime-local">` in local time. */
export function toInputValue(d: Date, dateOnly: boolean): string {
  const date = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

  return dateOnly ? date : `${date}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Parses `toInputValue` output as local time (a bare date is not read as UTC). */
export function fromInputValue(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?$/.exec(value);

  if (!m) return null;

  return new Date(+m[1], +m[2] - 1, +m[3], +(m[4] ?? 0), +(m[5] ?? 0));
}

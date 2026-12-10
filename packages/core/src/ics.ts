import { createId } from "./id";
import type { CalendarEvent, RecurrenceFrequency, RecurrenceRule, WeekDay } from "./types";

const DAYS = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"];
const FREQS: Record<RecurrenceFrequency, string> = {
  daily: "DAILY",
  weekly: "WEEKLY",
  monthly: "MONTHLY",
  yearly: "YEARLY",
};

const pad = (n: number) => String(n).padStart(2, "0");

const formatDate = (d: Date) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}`;

const formatDateTime = (d: Date) =>
  `${formatDate(d)}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}${pad(d.getUTCSeconds())}Z`;

const formatLocalDate = (d: Date) => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;

const escapeText = (s: string) =>
  s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

const unescapeText = (s: string) => s.replace(/\\n/gi, "\n").replace(/\\([,;\\])/g, "$1");

/** Folds lines longer than 75 octets as required by RFC 5545. */
function fold(line: string): string {
  const parts: string[] = [];
  let rest = line;

  while (rest.length > 74) {
    parts.push(rest.slice(0, 74));
    rest = ` ${rest.slice(74)}`;
  }
  parts.push(rest);

  return parts.join("\r\n");
}

function formatRule(rule: RecurrenceRule): string {
  const parts = [`FREQ=${FREQS[rule.freq]}`];

  if (rule.interval && rule.interval > 1) parts.push(`INTERVAL=${rule.interval}`);
  if (rule.byWeekday?.length) parts.push(`BYDAY=${rule.byWeekday.map((d) => DAYS[d]).join(",")}`);
  if (rule.count) parts.push(`COUNT=${rule.count}`);
  if (rule.until) parts.push(`UNTIL=${formatDateTime(rule.until)}`);

  return parts.join(";");
}

/** Serializes events to an iCalendar (.ics) document. Dates are written in UTC; all-day events as dates. */
export function toICS(events: CalendarEvent[], options: { name?: string; prodId?: string } = {}): string {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:${options.prodId ?? "-//calendar//EN"}`,
    "CALSCALE:GREGORIAN",
  ];

  if (options.name) lines.push(`X-WR-CALNAME:${escapeText(options.name)}`);

  const stamp = formatDateTime(new Date());

  for (const e of events) {
    lines.push("BEGIN:VEVENT", `UID:${e.id}`, `DTSTAMP:${stamp}`);

    if (e.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${formatLocalDate(e.start)}`, `DTEND;VALUE=DATE:${formatLocalDate(e.end)}`);
    } else {
      lines.push(`DTSTART:${formatDateTime(e.start)}`, `DTEND:${formatDateTime(e.end)}`);
    }

    lines.push(`SUMMARY:${escapeText(e.title)}`);
    if (e.description) lines.push(`DESCRIPTION:${escapeText(e.description)}`);
    if (e.recurrence) {
      lines.push(`RRULE:${formatRule(e.recurrence)}`);

      for (const ex of e.recurrence.exceptions ?? []) lines.push(`EXDATE:${formatDateTime(ex)}`);
    }

    lines.push("END:VEVENT");
  }

  lines.push("END:VCALENDAR");

  return `${lines.map(fold).join("\r\n")}\r\n`;
}

function parseDate(value: string, dateOnly: boolean): Date | undefined {
  const m = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/.exec(value.trim());

  if (!m) return undefined;

  const [y, mo, d] = [Number(m[1]), Number(m[2]) - 1, Number(m[3])];

  if (dateOnly || m[4] === undefined) return new Date(y, mo, d);

  const [h, mi, s] = [Number(m[4]), Number(m[5]), Number(m[6])];

  return m[7] ? new Date(Date.UTC(y, mo, d, h, mi, s)) : new Date(y, mo, d, h, mi, s);
}

function parseRule(value: string): RecurrenceRule | undefined {
  const map = new Map(value.split(";").map((p) => p.split("=") as [string, string]));
  const freq = (Object.keys(FREQS) as RecurrenceFrequency[]).find((f) => FREQS[f] === map.get("FREQ"));

  if (!freq) return undefined;

  const rule: RecurrenceRule = { freq };
  const interval = Number(map.get("INTERVAL"));
  const count = Number(map.get("COUNT"));
  const until = map.get("UNTIL");
  const byDay = map.get("BYDAY");

  if (interval > 1) rule.interval = interval;
  if (count > 0) rule.count = count;
  if (until) rule.until = parseDate(until, false);
  if (byDay) {
    const days = byDay
      .split(",")
      .map((d) => DAYS.indexOf(d.slice(-2)))
      .filter((d) => d >= 0);

    if (days.length) rule.byWeekday = days as WeekDay[];
  }

  return rule;
}

/** Parses the VEVENTs of an iCalendar document. Unsupported properties are ignored. */
export function parseICS(text: string): CalendarEvent[] {
  const lines = text.replace(/\r?\n[ \t]/g, "").split(/\r?\n/);
  const events: CalendarEvent[] = [];
  let current: CalendarEvent | undefined;
  let dateOnly = false;
  let hasEnd = false;

  for (const line of lines) {
    if (line === "BEGIN:VEVENT") {
      current = { id: createId(), title: "", start: new Date(NaN), end: new Date(NaN) };
      dateOnly = false;
      hasEnd = false;

      continue;
    }

    if (line === "END:VEVENT") {
      if (current && !Number.isNaN(current.start.getTime())) {
        if (!hasEnd) current.end = new Date(current.start.getTime() + (dateOnly ? 86400000 : 3600000));
        events.push(current);
      }
      current = undefined;

      continue;
    }

    if (!current) continue;

    const colon = line.indexOf(":");

    if (colon < 0) continue;

    const [name, ...params] = line.slice(0, colon).split(";");
    const value = line.slice(colon + 1);
    const isDate = params.includes("VALUE=DATE");

    switch (name.toUpperCase()) {
      case "UID":
        current.id = value;
        break;
      case "SUMMARY":
        current.title = unescapeText(value);
        break;
      case "DESCRIPTION":
        current.description = unescapeText(value);
        break;
      case "DTSTART": {
        const d = parseDate(value, isDate);

        if (d) current.start = d;
        dateOnly = isDate || value.length === 8;
        current.allDay = dateOnly || undefined;
        break;
      }
      case "DTEND": {
        const d = parseDate(value, isDate);

        if (d) {
          current.end = d;
          hasEnd = true;
        }
        break;
      }
      case "RRULE": {
        const rule = parseRule(value);

        if (rule) current.recurrence = { ...rule, exceptions: current.recurrence?.exceptions };
        break;
      }
      case "EXDATE": {
        const dates = value.split(",").map((v) => parseDate(v, isDate));
        const exceptions = [...(current.recurrence?.exceptions ?? []), ...dates.filter((d): d is Date => !!d)];

        current.recurrence = { ...(current.recurrence ?? { freq: "daily" }), exceptions };
        break;
      }
    }
  }

  return events;
}

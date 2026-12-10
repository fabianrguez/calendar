import type { CalendarEvent } from "@fabianrguez/calendar-core";

export const formatTime = (d: Date, locale?: string, hour12?: boolean) =>
  new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit", hour12 }).format(d);

export const formatEventTime = (e: CalendarEvent, locale?: string, hour12?: boolean) =>
  e.allDay ? "" : `${formatTime(e.start, locale, hour12)} – ${formatTime(e.end, locale, hour12)}`;

export const formatDate = (d: Date, opts: Intl.DateTimeFormatOptions, locale?: string) =>
  new Intl.DateTimeFormat(locale, opts).format(d);

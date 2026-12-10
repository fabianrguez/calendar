import type { CalendarEvent } from "./types";

type MaybePromise<T> = T | Promise<T>;

/** Where events are stored. May be sync or async. */
export interface StorageAdapter {
  /** Returns the saved events, or `null` if there is nothing (or it is invalid). */
  load(): MaybePromise<CalendarEvent[] | null>;
  save(events: CalendarEvent[]): MaybePromise<void>;
}

export const isEventList = (value: unknown): value is CalendarEvent[] => Array.isArray(value);
export const isPromise = <T>(v: MaybePromise<T>): v is Promise<T> => typeof (v as Promise<T>)?.then === "function";

/** Serializes events to JSON (dates as ISO strings). */
export const serializeEvents = (events: CalendarEvent[]) => JSON.stringify(events);

/** Revives `start`/`end` (and recurrence dates) of plain parsed JSON into `Date`s. Returns `null` if invalid. */
export function reviveEvents(parsed: unknown): CalendarEvent[] | null {
  if (!Array.isArray(parsed)) return null;

  const events = parsed.map((e) => {
    const event = { ...e, start: new Date(e.start), end: new Date(e.end) };

    if (e.recurrence) {
      event.recurrence = {
        ...e.recurrence,
        until: e.recurrence.until ? new Date(e.recurrence.until) : undefined,
        exceptions: e.recurrence.exceptions?.map((x: string) => new Date(x)),
      };
    }

    return event;
  });

  return events.every((e) => !Number.isNaN(e.start.getTime()) && !Number.isNaN(e.end.getTime())) ? events : null;
}

/** Parses `serializeEvents` output reviving `start`/`end` into `Date`s. Returns `null` if invalid. */
export function parseEvents(raw: string | null | undefined): CalendarEvent[] | null {
  if (!raw) return null;

  try {
    return reviveEvents(JSON.parse(raw));
  } catch {
    return null;
  }
}

export interface WebStorageOptions {
  /** Any object with `getItem` / `setItem`. Defaults to `localStorage`. */
  storage?: Pick<Storage, "getItem" | "setItem">;
  /** Version of the saved format. Saved data is wrapped as `{ version, events }`. */
  version?: number;
  /** Upgrades data saved with an older `version` (plain JSON, dates still strings). */
  migrate?: (events: unknown[], fromVersion: number) => unknown[];
}

/** Adapter for any object with the `Storage` interface (localStorage by default). */
export function createWebStorage(key: string, options: WebStorageOptions = {}): StorageAdapter {
  const { version, migrate } = options;
  const target = () => options.storage ?? (typeof localStorage === "undefined" ? undefined : localStorage);

  return {
    load() {
      const raw = target()?.getItem(key);

      if (!raw) return null;

      try {
        const parsed = JSON.parse(raw);
        const wrapped = !Array.isArray(parsed) && parsed && typeof parsed === "object" && "events" in parsed;
        const saved = wrapped ? ((parsed as { version?: number }).version ?? 0) : 0;
        let list: unknown = wrapped ? (parsed as { events: unknown }).events : parsed;

        if (version !== undefined && saved !== version && migrate && Array.isArray(list)) list = migrate(list, saved);

        return reviveEvents(list);
      } catch {
        return null;
      }
    },
    save(events) {
      target()?.setItem(key, version === undefined ? serializeEvents(events) : JSON.stringify({ version, events }));
    },
  };
}

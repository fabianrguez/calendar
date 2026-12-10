---

title: Storage
description: Persist events with synchronous or asynchronous adapters.
---

```ts
interface StorageAdapter {
  load(): CalendarEvent[] | null | Promise<CalendarEvent[] | null>;
  save(events: CalendarEvent[]): void | Promise<void>;
}
```

`load` returns `null` if there is nothing (or it is invalid).

## Web storage

`createWebStorage(key, options?)` uses `localStorage` by default. Pass `{ storage: sessionStorage }` or any object with `getItem` and `setItem`.

```ts
import { createWebStorage } from "@fabianrguez/calendar-core";

const storage = createWebStorage("my-calendar");
```

### Versions and migrations

Set `version` to save as `{ version, events }` and use `migrate` to upgrade older data. It receives the plain JSON list (dates still strings) and the version it was saved with (`0` for data saved without a version).

```ts
const storage = createWebStorage("my-calendar", {
  version: 2,
  migrate: (events, from) => (from < 2 ? events.map((e) => ({ ...e, calendarId: "personal" })) : events),
});
```

## Custom adapter

```ts
import { parseEvents, serializeEvents, type StorageAdapter } from "@fabianrguez/calendar-core";

const apiStorage: StorageAdapter = {
  async load() {
    const res = await fetch("/api/events");

    return res.ok ? parseEvents(await res.text()) : null;
  },
  async save(events) {
    await fetch("/api/events", { method: "PUT", body: serializeEvents(events) });
  },
};
```

`serializeEvents` writes JSON with dates as ISO strings and `parseEvents` revives `start`, `end` and the recurrence dates, returning `null` if the input is invalid.

### IndexedDB

Asynchronous adapters work as is: the store (and `<Calendar storage>`) wait for `load()` and keep any change made meanwhile. Use IndexedDB for larger calendars or when you want to avoid `localStorage` limits.

```ts
import { reviveEvents, serializeEvents, type StorageAdapter } from "@fabianrguez/calendar-core";

const open = () =>
  new Promise<IDBDatabase>((resolve, reject) => {
    const req = indexedDB.open("calendar", 1);

    req.onupgradeneeded = () => req.result.createObjectStore("kv");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });

const run = async <T>(mode: IDBTransactionMode, fn: (store: IDBObjectStore) => IDBRequest<T>) => {
  const db = await open();

  return new Promise<T>((resolve, reject) => {
    const req = fn(db.transaction("kv", mode).objectStore("kv"));

    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
};

export const indexedDbStorage: StorageAdapter = {
  async load() {
    const raw = await run<string | undefined>("readonly", (s) => s.get("events"));

    return raw ? reviveEvents(JSON.parse(raw)) : null;
  },
  async save(events) {
    await run("readwrite", (s) => s.put(serializeEvents(events), "events"));
  },
};
```

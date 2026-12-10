---

title: Almacenamiento
description: Persiste los eventos con adaptadores síncronos o asíncronos.
---

```ts
interface StorageAdapter {
  load(): CalendarEvent[] | null | Promise<CalendarEvent[] | null>;
  save(events: CalendarEvent[]): void | Promise<void>;
}
```

`load` devuelve `null` si no hay nada (o no es válido).

## Web storage

`createWebStorage(key, options?)` usa `localStorage` por defecto. Pasa `{ storage: sessionStorage }` o cualquier objeto con `getItem` y `setItem`.

```ts
import { createWebStorage } from "@fabianrguez/calendar-core";

const storage = createWebStorage("my-calendar");
```

### Versiones y migraciones

Indica `version` para guardar como `{ version, events }` y usa `migrate` para actualizar datos antiguos. Recibe la lista JSON simple (las fechas aún son texto) y la versión con la que se guardó (`0` si se guardó sin versión).

```ts
const storage = createWebStorage("my-calendar", {
  version: 2,
  migrate: (events, from) => (from < 2 ? events.map((e) => ({ ...e, calendarId: "personal" })) : events),
});
```

## Adaptador propio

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

`serializeEvents` escribe JSON con las fechas como cadenas ISO y `parseEvents` recupera `start`, `end` y las fechas de recurrencia, devolviendo `null` si la entrada no es válida.

### IndexedDB

Los adaptadores asíncronos funcionan tal cual: el store (y `<Calendar storage>`) esperan a `load()` y conservan cualquier cambio hecho mientras tanto. Usa IndexedDB para calendarios grandes o para evitar los límites de `localStorage`.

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

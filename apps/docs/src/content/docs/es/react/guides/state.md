---

title: Estado y almacenamiento
description: Modo controlado, no controlado y adaptadores de almacenamiento.
---

## Modo controlado

Eres dueño de la lista de eventos:

```tsx
const [events, setEvents] = useState<CalendarEvent[]>(initial);

<Calendar events={events} onChange={setEvents} editable />;
```

`onChange` recibe la lista completa tras cada alta, edición, borrado, movimiento o redimensionado.

## Modo no controlado

Pasa `defaultEvents` y deja que el componente mantenga el estado. Añade `storage` para persistirlo:

```tsx
import { createWebStorage } from "@fabianrguez/calendar-react";

<Calendar defaultEvents={seed} storage={createWebStorage("my-calendar")} />;
```

`createWebStorage(key, { storage?, version?, migrate? })` usa `localStorage` por defecto; pasa `sessionStorage` u otro objeto con `getItem`/`setItem` si quieres.

## Adaptador propio

El adaptador puede ser **síncrono o asíncrono**:

```ts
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

`load` devuelve `null` si no hay nada (o es inválido). Los errores de carga o guardado llegan a `onStorageError` (por defecto `console.error`). `parseEvents` y `serializeEvents` convierten las fechas correctamente.

## `useCalendarStore`

Para cambiar eventos desde fuera del calendario (un botón, un websocket) o persistirlos, usa el hook. Crea un [store](/es/core/store/) una sola vez y mantiene el componente suscrito:

```tsx
import { Calendar, createWebStorage, useCalendarStore } from "@fabianrguez/calendar-react";

function App() {
  const { store, events, calendarProps } = useCalendarStore({ storage: createWebStorage("my-calendar") });

  return (
    <>
      <button onClick={() => store.addEvent({ title: "Llamada", start: new Date() })}>Añadir</button>
      <Calendar {...calendarProps} editable />
    </>
  );
}
```

`calendarProps` es `{ events, onChange }`. El store también ofrece `updateEvent`, `removeEvent`, `moveEvent`, `resizeEvent` y `getEventsInRange`.

## Datos remotos

No hace falta una «fuente remota»: pide los datos con la librería que prefieras, mapéalos a `CalendarEvent[]` y pásalos por `events`. Combínalo con `onRangeChange` para pedir solo el rango visible.

## Sin React

La lógica de estado también está disponible como un [store](/es/core/store/) sin UI en el paquete core.

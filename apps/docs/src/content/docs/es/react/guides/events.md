---

title: Eventos
description: El modelo de datos de un evento.
---

```ts
interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date; // exclusivo
  allDay?: boolean;
  description?: string;
  color?: string; // cualquier color CSS
  data?: Record<string, unknown>; // datos para renders propios
  recurrence?: RecurrenceRule; // convierte el evento en una serie
  calendarId?: string; // capa (ver «Calendarios y recursos»)
  resourceId?: string; // fila del cronograma
}
```

:::caution
`end` es **exclusivo**. Un evento de 9:00 a 10:00 termina en `10:00`; uno de día completo que dura un día acaba al día siguiente a las 00:00.
:::

## Eventos de día completo y multidía

Los eventos `allDay` y los que cruzan varios días se dibujan como **barras continuas** (en la fila «todo el día» de semana/día y en la vista mes).

## Color

Se resuelve en este orden: `event.color` → color del calendario (`calendarId`) → color del recurso (`resourceId`) → azul por defecto. Cada evento expone la variable CSS `--event-color`, de modo que `classNames.event` puede reestilizarlo, por ejemplo `!bg-[var(--event-color)]`.

## Datos propios

`data` viaja con el evento y está disponible en `renderEvent` y `renderEventPopover`:

```tsx
<Calendar
  renderEvent={({ event }) => (
    <span>
      {event.title} · {String(event.data?.team)}
    </span>
  )}
/>;
```

## Funciones puras

En modo controlado puedes usar `eventUtils` (reexportado desde `calendar-core`): `addEvent`, `moveEvent`, `resizeEvent`, `eventsOnDay`, `expandEvents`…

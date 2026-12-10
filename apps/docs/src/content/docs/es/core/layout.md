---

title: Maquetación
description: Coloca eventos solapados y barras multidía.
---

## Eventos con hora: `layoutDay`

`layoutDay(events, day)` devuelve los eventos con hora (no de día completo) de un día, colocados en paralelo cuando se solapan:

```ts
interface PositionedEvent {
  event: CalendarEvent;
  startMinutes: number; // minutos desde medianoche, recortados al día
  endMinutes: number;
  column: number; // columna de solape (desde 0)
  columns: number; // columnas totales de su grupo de solape
}
```

```ts
const items = layoutDay(events, day);
// left = column / columns, width = 1 / columns
```

## Barras multidía: `layoutBars`

`layoutBars(events, days)` maqueta los eventos de día completo y multidía como barras sobre una fila de días (por ejemplo una semana). Los días pueden saltarse fechas, como los fines de semana ocultos.

```ts
interface BarSegment {
  event: CalendarEvent;
  start: number; // primera columna cubierta (inclusive, desde 0)
  end: number; // última columna cubierta (inclusive)
  lane: number; // fila; las barras solapadas nunca comparten carril
  continuesBefore: boolean; // empieza antes de los días visibles
  continuesAfter: boolean; // termina después de los días visibles
}
```

`isBarEvent(event)` indica si un evento debe dibujarse como barra.

---

title: Primeros pasos
description: "Inicializa un calendario con el core: store, rango visible y renderizado."
---

El core no tiene UI, así que un calendario se construye con tres piezas: un **store** que guarda los eventos, el **rango visible** de la vista actual y **tu propio renderizado**. Este ejemplo dibuja un mes con DOM puro.

## 1. Crea el store

```ts
import { createCalendarStore, createWebStorage, type CalendarEvent } from "@fabianrguez/calendar-core";

const defaultEvents: CalendarEvent[] = [
  { id: "1", title: "Reunión", start: new Date(2026, 11, 9, 10), end: new Date(2026, 11, 9, 11) },
];

const store = createCalendarStore({
  defaultEvents, // se usan cuando no hay nada guardado
  storage: createWebStorage("my-calendar"), // opcional: persiste en localStorage
});

await store.ready; // espera la carga inicial (solo hace falta con almacenamiento asíncrono)
```

## 2. Mantén el estado de la vista

La fecha y la vista actuales son simples variables; el core solo ofrece utilidades para trabajar con ellas.

```ts
import { getVisibleRange, navigate, type CalendarView } from "@fabianrguez/calendar-core";

let view: CalendarView = "month";
let date = new Date();

const prev = () => {
  date = navigate(view, date, -1);
  render();
};
const next = () => {
  date = navigate(view, date, 1);
  render();
};
```

## 3. Renderiza

Expande los eventos recurrentes del rango visible y colócalos en cada día:

```ts
import { eventUtils, getMonthGrid } from "@fabianrguez/calendar-core";

const root = document.querySelector("#calendar")!;

function render() {
  const weekStartsOn = 1; // lunes
  const range = getVisibleRange(view, date, weekStartsOn);
  const events = eventUtils.expandEvents(store.getState(), range);

  root.innerHTML = getMonthGrid(date, weekStartsOn)
    .map((week) =>
      week
        .map((day) => {
          const items = eventUtils
            .eventsOnDay(events, day)
            .map((e) => `<li>${e.title}</li>`)
            .join("");

          return `<div><b>${day.getDate()}</b><ul>${items}</ul></div>`;
        })
        .join(""),
    )
    .join("");
}

store.subscribe(render); // vuelve a pintar en cada cambio
render();
```

:::caution
Escapa el texto del usuario (como `title`) antes de ponerlo en `innerHTML`, o construye los nodos con `textContent`.
:::

## 4. Cambia eventos

Cada modificación avisa a los suscriptores y persiste mediante el adaptador:

```ts
const created = store.addEvent({ title: "Comida", start: new Date(2026, 11, 10, 14) });

store.moveEvent(created.id, new Date(2026, 11, 11, 14));
store.removeEvent(created.id);
```

## Siguientes pasos

- [Fechas](/es/core/dates/) para cuadrículas, rangos y navegación por vista.
- [Maquetación](/es/core/layout/) para colocar eventos solapados en rejillas horarias y barras multidía.
- [Recurrencia](/es/core/recurrence/) y [Almacenamiento](/es/core/storage/).
- ¿Usas React? El [componente `<Calendar />`](/es/react/getting-started/) hace todo esto por ti.

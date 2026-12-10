---

title: Eventos
description: Funciones puras para trabajar con listas de eventos (eventUtils).
---

Cada función de `eventUtils` recibe una lista de eventos y devuelve una **nueva**, lo que las hace ideales para estado controlado.

```ts
import { eventUtils, type CalendarEvent } from "@fabianrguez/calendar-core";

let events: CalendarEvent[] = [];

events = eventUtils.addEvent(events, { title: "Reunión", start, end });
events = eventUtils.moveEvent(events, "id-1", new Date(2026, 11, 4, 10));
events = eventUtils.resizeEvent(events, "id-1", new Date(2026, 11, 4, 12));
events = eventUtils.removeEvent(events, "id-1");
```

## Funciones

| Función                           | Descripción                                                                    |
| --------------------------------- | ------------------------------------------------------------------------------ |
| `addEvent(events, input)`         | Añade un evento. Genera el `id` y `end` es una hora después por defecto.       |
| `updateEvent(events, id, patch)`  | Aplica una actualización parcial.                                              |
| `removeEvent(events, id)`         | Elimina un evento.                                                             |
| `moveEvent(events, id, newStart)` | Mueve un evento manteniendo su duración.                                       |
| `resizeEvent(events, id, newEnd)` | Cambia el final de un evento.                                                  |
| `shiftEvent(event, newStart)`     | Devuelve el `{ start, end }` que tendría el evento en `newStart`.              |
| `eventsInRange(events, range)`    | Eventos que se solapan con un `DateRange`.                                     |
| `eventsOnDay(events, day)`        | Eventos que se solapan con un día.                                             |
| `sortEvents(events)`              | Día completo primero, luego por inicio y el más largo primero.                 |
| `effectiveEnd(event)`             | Último instante que ocupa el evento (los de día completo cubren días enteros). |

Para series recurrentes consulta [Recurrencia](/es/core/recurrence/).

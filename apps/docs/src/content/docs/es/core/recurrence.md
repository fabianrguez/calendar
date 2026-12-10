---

title: Recurrencia
description: Expande series en ocurrencias y edítalas.
---

Un evento recurrente se guarda **una sola vez** con una regla `recurrence`:

```ts
interface RecurrenceRule {
  freq: "daily" | "weekly" | "monthly" | "yearly";
  interval?: number; // cada N unidades (1 por defecto)
  byWeekday?: WeekDay[]; // solo semanal, 0 = domingo
  until?: Date; // último día (inclusive) en el que puede empezar una ocurrencia
  count?: number; // número total de ocurrencias
  exceptions?: Date[]; // fechas de inicio originales excluidas
}
```

## Expandir

`expandEvents(events, range)` sustituye cada serie por las ocurrencias que se solapan con `range`. Las ocurrencias llevan `seriesId` y el id `${seriesId}::${start ms}`; el resto de eventos pasan sin cambios.

```ts
import { eventUtils } from "@fabianrguez/calendar-core";

const visible = eventUtils.expandEvents(events, { start, end });
```

## Editar una ocurrencia

```ts
// ámbito: "this" | "following" | "all"
events = eventUtils.updateOccurrence(events, occurrence, { title: "Movida" }, "following");
events = eventUtils.removeOccurrence(events, occurrence, "this");
```

| Ámbito        | Efecto                                                    |
| ------------- | --------------------------------------------------------- |
| `"this"`      | Solo esa ocurrencia (pasa a ser un evento independiente). |
| `"following"` | Esa y las siguientes (la serie se divide).                |
| `"all"`       | Toda la serie.                                            |

:::note
Las reglas mensuales del tipo «n-ésimo día de la semana» aún no están soportadas. Las reglas mensuales y anuales omiten las fechas que no existen (por ejemplo el día 31).
:::

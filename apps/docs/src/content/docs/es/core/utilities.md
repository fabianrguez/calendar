---

title: Etiquetas, horario e ids
description: Etiquetas, horario laboral y generación de ids.
---

## Etiquetas

`defaultLabels` es el objeto `Labels` en inglés que usa la UI; cópialo y tradúcelo para construir tu propia interfaz.

```ts
import { defaultLabels, type Labels } from "@fabianrguez/calendar-core";

const es: Labels = { ...defaultLabels, today: "Hoy" };
```

## Horario laboral

```ts
interface BusinessHours {
  daysOfWeek?: WeekDay[]; // de lunes a viernes por defecto
  startTime?: string; // "09:00"
  endTime?: string; // "17:00" o "24:00"
}
```

| Función                                              | Descripción                                             |
| ---------------------------------------------------- | ------------------------------------------------------- |
| `normalizeBusinessHours(value)`                      | Convierte `boolean`, un rango o una lista en una lista. |
| `businessIntervals(hours, day)`                      | Pares `[minutoInicio, minutoFin]` fusionados de un día. |
| `nonBusinessIntervals(hours, day, from?, to?)`       | Los tramos «cerrados» del día.                          |
| `isRangeInBusinessHours(hours, start, end, allDay?)` | Si un rango cabe dentro del horario laboral.            |

## Ids

`createId()` genera un id único para un evento.

---

title: Fechas
description: Utilidades de fechas, cuadrículas de mes, rangos visibles y navegación.
---

Todas las utilidades trabajan en hora local y nunca modifican sus argumentos.

## Básicas

| Función                                            | Descripción                                            |
| -------------------------------------------------- | ------------------------------------------------------ |
| `startOfDay(d)`, `startOfMonth(d)`                 | Primer instante del día / mes.                         |
| `startOfWeek(d, weekStartsOn)`                     | Primer día de la semana (`0` = domingo por defecto).   |
| `addDays(d, n)`, `addMonths(d, n)`                 | Desplazan una fecha, ajustando el día en meses cortos. |
| `isSameDay(a, b)`, `isSameMonth(a, b)`             | Comparaciones.                                         |
| `diffInDays(a, b)`                                 | Días naturales entre dos fechas.                       |
| `minutesIntoDay(d)`, `setMinutesOfDay(d, minutes)` | Leen o fijan la hora del día en minutos.               |
| `eachDay(start, n)`                                | `n` días consecutivos.                                 |
| `getWeekNumber(d)`, `dateOfWeek(year, week)`       | Número de semana ISO y su inversa.                     |

## Cuadrículas

```ts
import { getMonthGrid, getWeekDays } from "@fabianrguez/calendar-core";

const weeks = getMonthGrid(new Date(2026, 11, 9), 1); // Date[][], semanas que empiezan en lunes
const days = getWeekDays(new Date(2026, 11, 9), 1); // Date[7]
```

## Rango visible y navegación

`getVisibleRange(view, date, weekStartsOn?, agendaDays?, dayCount?)` devuelve el rango `{ start, end }` (fin exclusivo) que muestra una vista. `navigate(view, date, direction, agendaDays?, dayCount?)` avanza un paso atrás (`-1`) o adelante (`1`).

```ts
import { getVisibleRange, navigate } from "@fabianrguez/calendar-core";

const range = getVisibleRange("week", new Date(), 1);
const next = navigate("week", new Date(), 1);
```

Las vistas son `"month" | "week" | "day" | "agenda" | "year" | "days" | "timeline"`.

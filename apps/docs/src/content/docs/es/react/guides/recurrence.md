---

title: Eventos recurrentes
description: Series, excepciones y ámbito de edición.
---

```ts
{
  id: "gym",
  title: "Gimnasio",
  start,
  end,
  recurrence: { freq: "weekly", byWeekday: [1, 3], until: new Date(2026, 5, 30) },
}
```

```ts
interface RecurrenceRule {
  freq: "daily" | "weekly" | "monthly" | "yearly";
  interval?: number; // cada N unidades (1 por defecto)
  byWeekday?: WeekDay[]; // solo semanal, 0 = domingo
  until?: Date; // último día (inclusive) en que puede empezar una ocurrencia
  count?: number; // número total de ocurrencias
  exceptions?: Date[]; // inicios originales excluidos
}
```

## Cómo se almacena

La serie se guarda **una sola vez** (en `events`, `onChange` y el almacenamiento) y se expande en ocurrencias al dibujar. Cada ocurrencia tiene `seriesId` y el id `${seriesId}::${start ms}`. `onEventClick`, `renderEvent` y `renderEventForm` reciben la ocurrencia.

## Ámbito

Editar o borrar una ocurrencia pide un **ámbito**:

| Ámbito        | Efecto                                                    |
| ------------- | --------------------------------------------------------- |
| `"this"`      | Solo esa ocurrencia (pasa a ser un evento independiente). |
| `"following"` | Esa y las siguientes (se divide la serie).                |
| `"all"`       | Toda la serie.                                            |

El formulario por defecto muestra las opciones. Con un `renderEventForm` propio se pasa con `submit(values, { scope })` y `remove(scope)`, y la regla se fija con `values.recurrence` (`undefined` la elimina).

Al arrastrar o redimensionar una ocurrencia se aplica `recurringDragScope` (por defecto `"this"`).

## Funciones del core

Expandir series y editar ocurrencias sin el componente se explica en la [recurrencia del core](/es/core/recurrence/).

:::note
Todavía no se admiten reglas mensuales del tipo «n-ésimo día de la semana».
:::

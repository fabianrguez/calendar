---

title: Instalación
description: Instala el paquete core.
---

```bash
npm install @fabianrguez/calendar-core
```

El paquete se distribuye como módulos ES con tipos de TypeScript y no tiene dependencias en tiempo de ejecución.

```ts
import { createCalendarStore, eventUtils, toICS } from "@fabianrguez/calendar-core";
```

Todo se exporta desde la raíz del paquete; `eventUtils` es un espacio de nombres que agrupa las funciones puras de eventos.

## Imports por subruta

El paquete no tiene efectos secundarios, así que los bundlers ya descartan lo que no usas. Si prefieres imports explícitos, cada área tiene también su subruta:

| Subruta           | Contenido                                               |
| ----------------- | ------------------------------------------------------- |
| `/dates`          | Utilidades de fechas (`addDays`, `getVisibleRange`…).   |
| `/recurrence`     | `expandEvents`, `updateOccurrence`, `removeOccurrence`. |
| `/layout`         | `layoutDay`, `layoutBars`.                              |
| `/store`          | `createCalendarStore`.                                  |
| `/storage`        | `createWebStorage`, `parseEvents`, `serializeEvents`.   |
| `/ics`            | `parseICS`, `toICS`.                                    |
| `/labels`         | Etiquetas por defecto.                                  |
| `/business-hours` | Utilidades de horario laboral.                          |

```ts
import { parseICS } from "@fabianrguez/calendar-core/ics";
```

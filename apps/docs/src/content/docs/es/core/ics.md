---

title: iCalendar (.ics)
description: Importar y exportar con Google, Apple y Outlook.
---

`toICS` y `parseICS` están en `@fabianrguez/calendar-core`:

```ts
import { parseICS, toICS } from "@fabianrguez/calendar-core";

const text = toICS(events, { name: "Mi calendario" });
const imported = parseICS(await file.text());
```

Descargar un fichero:

```ts
const blob = new Blob([toICS(events)], { type: "text/calendar" });
const a = document.createElement("a");

a.href = URL.createObjectURL(blob);
a.download = "calendar.ics";
a.click();
```

## Campos admitidos

`UID`, `SUMMARY`, `DESCRIPTION`, `DTSTART` / `DTEND` (con hora y de día completo), `RRULE` (`FREQ`, `INTERVAL`, `BYDAY`, `COUNT`, `UNTIL`) y `EXDATE`.

El ejemplo «Por defecto» de la [demo de React](/es/react/examples/) incluye botones de exportar e importar.

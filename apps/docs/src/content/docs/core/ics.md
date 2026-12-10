---

title: iCalendar (.ics)
description: Import and export with Google, Apple and Outlook.
---

`toICS` and `parseICS` live in `@fabianrguez/calendar-core`:

```ts
import { parseICS, toICS } from "@fabianrguez/calendar-core";

const text = toICS(events, { name: "My calendar" });
const imported = parseICS(await file.text());
```

Downloading a file:

```ts
const blob = new Blob([toICS(events)], { type: "text/calendar" });
const a = document.createElement("a");

a.href = URL.createObjectURL(blob);
a.download = "calendar.ics";
a.click();
```

## Supported fields

`UID`, `SUMMARY`, `DESCRIPTION`, `DTSTART` / `DTEND` (timed and all-day), `RRULE` (`FREQ`, `INTERVAL`, `BYDAY`, `COUNT`, `UNTIL`) and `EXDATE`.

The [React demo](/react/examples/) "Default" example includes export and import buttons.

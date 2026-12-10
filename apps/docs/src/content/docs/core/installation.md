---

title: Installation
description: Install the core package.
---

```bash
npm install @fabianrguez/calendar-core
```

The package ships ES modules with TypeScript types and has no runtime dependencies.

```ts
import { createCalendarStore, eventUtils, toICS } from "@fabianrguez/calendar-core";
```

Everything is exported from the package root; `eventUtils` is a namespace that groups the pure event functions.

## Subpath imports

The package is side-effect free, so bundlers already drop what you don't use. If you prefer explicit imports, each area also has its own subpath:

| Subpath           | Contents                                                       |
| ----------------- | -------------------------------------------------------------- |
| `/dates`          | Date helpers (`addDays`, `getVisibleRange`, `getWeekNumber`…). |
| `/recurrence`     | `expandEvents`, `updateOccurrence`, `removeOccurrence`.        |
| `/layout`         | `layoutDay`, `layoutBars`.                                     |
| `/store`          | `createCalendarStore`.                                         |
| `/storage`        | `createWebStorage`, `parseEvents`, `serializeEvents`.          |
| `/ics`            | `parseICS`, `toICS`.                                           |
| `/labels`         | Default labels.                                                |
| `/business-hours` | Business hours helpers.                                        |

```ts
import { parseICS } from "@fabianrguez/calendar-core/ics";
```

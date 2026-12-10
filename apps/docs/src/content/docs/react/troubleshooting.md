---

title: Troubleshooting
description: Fixes for the most common setup problems.
---

In development the component logs a `[calendar]` warning for most of these.

## The calendar has no styles

Load the styles in one of two ways (see [Installation](/react/installation/)):

```css
/* Tailwind v4 */
@import "tailwindcss";
@import "@fabianrguez/calendar-react/tailwind.css";
```

```ts
// Without Tailwind
import "@fabianrguez/calendar-react/styles.css";
```

## The calendar is tiny or has no height

It takes the width of its container. Give it a height with `className`, for example `className="h-[700px]"`.

## Edits don't stick (controlled mode)

With `events`, you own the state: pass `onChange` and store the result.

```tsx
const [events, setEvents] = useState<CalendarEvent[]>(initial);

<Calendar events={events} onChange={setEvents} permissions={{ edit: true }} />;
```

`defaultEvents` and `storage` are ignored when `events` is set.

## Events don't show up

- `start` and `end` must be `Date` objects, not strings. If you load JSON, convert it with `parseEvents(text)`.
- `end` must not be before `start`, and ids must be unique.
- `editable` and `permissions` are off by default: the calendar is read-only until you enable them.

## The timeline view is empty

It needs `resources`, and each event must set `resourceId`.

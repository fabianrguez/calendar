---

title: Imperative API
description: Control the calendar from outside with apiRef.
---

```tsx
import { Calendar, type CalendarApi } from "@fabianrguez/calendar-react";
import { useRef } from "react";

export function App() {
  const api = useRef<CalendarApi>(null);

  return (
    <>
      <button type="button" onClick={() => api.current?.today()}>
        Today
      </button>
      <button type="button" onClick={() => api.current?.undo()} disabled={!api.current?.canUndo()}>
        Undo
      </button>
      <Calendar apiRef={api} undoRedo printable toolbar={false} />
    </>
  );
}
```

| Method                    | Description                                            |
| ------------------------- | ------------------------------------------------------ |
| `undo()` / `redo()`       | Undoes / redoes the last change (requires `undoRedo`). |
| `canUndo()` / `canRedo()` | Whether there is anything to undo / redo.              |
| `print()`                 | Prints only the calendar (requires `printable`).       |
| `prev()` / `next()`       | Previous / next period.                                |
| `today()`                 | Goes back to today.                                    |

## `useCalendarApi()`

Inside `renderToolbar`, `renderEvent`, `renderEventPopover`... use the hook instead of passing props down. It returns the same methods as `apiRef` plus the current state:

```tsx
import { Calendar, useCalendarApi } from "@fabianrguez/calendar-react";

function Title() {
  const { title, view, setView, prev, next } = useCalendarApi();
  // ...
}

<Calendar renderToolbar={() => <Title />} />;
```

It also returns `views`, `date`, `setDate`, `today`, `undo`, `redo`, `canUndo()`, `canRedo()` and `print()`. It throws outside a `<Calendar>`.

:::note
`canUndo()` and `canRedo()` read the state at the time of the call; they do not trigger renders. For reactive buttons use `renderToolbar`, whose context includes `canUndo` and `canRedo` as booleans.
:::

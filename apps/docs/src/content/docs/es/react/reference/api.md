---

title: API imperativa
description: Controlar el calendario desde fuera con apiRef.
---

```tsx
import { Calendar, type CalendarApi } from "@fabianrguez/calendar-react";
import { useRef } from "react";

export function App() {
  const api = useRef<CalendarApi>(null);

  return (
    <>
      <button type="button" onClick={() => api.current?.today()}>
        Hoy
      </button>
      <button type="button" onClick={() => api.current?.undo()} disabled={!api.current?.canUndo()}>
        Deshacer
      </button>
      <Calendar apiRef={api} undoRedo printable toolbar={false} />
    </>
  );
}
```

| Método                    | Descripción                                              |
| ------------------------- | -------------------------------------------------------- |
| `undo()` / `redo()`       | Deshace / rehace el último cambio (requiere `undoRedo`). |
| `canUndo()` / `canRedo()` | Si hay algo que deshacer / rehacer.                      |
| `print()`                 | Imprime solo el calendario (requiere `printable`).       |
| `prev()` / `next()`       | Periodo anterior / siguiente.                            |
| `today()`                 | Vuelve a hoy.                                            |

## `useCalendarApi()`

Dentro de `renderToolbar`, `renderEvent`, `renderEventPopover`... usa el hook en vez de pasar props. Devuelve los mismos métodos que `apiRef` más el estado actual:

```tsx
import { Calendar, useCalendarApi } from "@fabianrguez/calendar-react";

function Title() {
  const { title, view, setView, prev, next } = useCalendarApi();
  // ...
}

<Calendar renderToolbar={() => <Title />} />;
```

También devuelve `views`, `date`, `setDate`, `today`, `undo`, `redo`, `canUndo()`, `canRedo()` y `print()`. Lanza un error fuera de `<Calendar>`.

:::note
`canUndo()` y `canRedo()` leen el estado en el momento de la llamada; no provocan renders. Para botones reactivos usa `renderToolbar`, cuyo contexto incluye `canUndo` y `canRedo` como booleanos.
:::

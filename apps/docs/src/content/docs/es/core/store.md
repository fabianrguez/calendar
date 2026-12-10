---

title: Store
description: Un store de eventos observable.
---

`createCalendarStore` mantiene la lista de eventos, avisa a los suscriptores y persiste mediante un [adaptador de almacenamiento](/es/core/storage/) opcional.

```ts
import { createCalendarStore } from "@fabianrguez/calendar-core";

const store = createCalendarStore({ defaultEvents, storage });

const unsubscribe = store.subscribe((events) => console.log(events));

store.addEvent({ title: "Reunión", start, end });
```

## Opciones

| Opción           | Descripción                                                 |
| ---------------- | ----------------------------------------------------------- |
| `defaultEvents`  | Eventos iniciales.                                          |
| `storage`        | Un `StorageAdapter`, síncrono o asíncrono.                  |
| `onChange`       | Se llama con la lista completa tras cada cambio.            |
| `onStorageError` | Errores al cargar o guardar. Por defecto `console.error`.   |
| `undoRedo`       | `true` (100 pasos) o un número: activa `undo()` / `redo()`. |

## API

| Miembro                   | Descripción                                                                                                        |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `getState()`              | Eventos actuales.                                                                                                  |
| `ready`                   | Promesa que se resuelve al terminar la carga inicial.                                                              |
| `setEvents(events)`       | Reemplaza la lista.                                                                                                |
| `subscribe(listener)`     | Devuelve una función para cancelar la suscripción.                                                                 |
| `addEvent(input)`         | Añade y devuelve el nuevo evento (`NewEvent`: `id` y `end` opcionales; fechas como `Date`, texto ISO o timestamp). |
| `getEventsInRange(range)` | Eventos que solapan `{ start, end }`, con las series recurrentes expandidas.                                       |
| `updateEvent(id, patch)`  | Actualización parcial.                                                                                             |
| `removeEvent(id)`         | Elimina un evento.                                                                                                 |
| `moveEvent(id, newStart)` | Mueve manteniendo la duración.                                                                                     |
| `resizeEvent(id, newEnd)` | Cambia el final.                                                                                                   |
| `undo()` / `redo()`       | Recorren el historial (requiere `undoRedo`).                                                                       |
| `canUndo()` / `canRedo()` | Si hay algo que deshacer / rehacer.                                                                                |

## Errores legibles

`addEvent` lanza un error descriptivo si la fecha no es válida, el `end` es anterior al `start`, falta el `title` o el `id` está duplicado, por ejemplo: ``[calendar] `start` is not a valid date: nope.``

Si el usuario cambia algo mientras una carga asíncrona sigue pendiente, el cambio prevalece sobre los datos cargados.

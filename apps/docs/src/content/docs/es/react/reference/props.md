---

title: Props de <Calendar />
description: Todas las props del componente.
---

Todas son opcionales. `editable` y cada opción de `permissions` valen `false` por defecto.

## Datos

| Prop                         | Tipo                    | Descripción                                              |
| ---------------------------- | ----------------------- | -------------------------------------------------------- |
| `events`                     | `CalendarEvent[]`       | Modo controlado.                                         |
| `onChange`                   | `(events) => void`      | Lista completa tras cada cambio.                         |
| `defaultEvents`              | `CalendarEvent[]`       | Modo no controlado: eventos iniciales.                   |
| `storage`                    | `StorageAdapter`        | Persistencia (síncrona o asíncrona). Solo no controlado. |
| `onStorageError`             | `(error) => void`       | Error al cargar o guardar. Por defecto `console.error`.  |
| `calendars`                  | `CalendarSource[]`      | Capas de eventos (`event.calendarId`).                   |
| `onCalendarVisibilityChange` | `(id, visible) => void` | Se llama al mostrar u ocultar una capa.                  |
| `calendarList`               | `boolean`               | Muestra la lista de casillas (`true`).                   |
| `resources`                  | `Resource[]`            | Filas del cronograma (`event.resourceId`).               |

## Vista y fecha

| Prop                                    | Tipo                             | Descripción                                                                                                   |
| --------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `view` / `defaultView` / `onViewChange` | `ViewId`                         | Vista actual, controlada o no.                                                                                |
| `date` / `defaultDate` / `onDateChange` | `Date`                           | Fecha de referencia, controlada o no.                                                                         |
| `onRangeChange`                         | `({ start, end, view }) => void` | Cambia el rango visible (`end` exclusivo).                                                                    |
| `views`                                 | `ViewId[]`                       | Vistas de la barra. Por defecto `month`, `week`, `day`, `agenda` (+ `timeline` con `resources`).              |
| `customViews`                           | `Record<string, CustomView>`     | Vistas propias por id. Añade los ids a `views`. Ver [Vistas propias](/es/react/guides/views/#vistas-propias). |
| `dayCount`                              | `number`                         | Días de la vista `days` (3).                                                                                  |
| `agendaDays`                            | `number`                         | Días de la agenda (30).                                                                                       |
| `datePicker`                            | `boolean`                        | Selector de salto al pulsar el título (`true`).                                                               |
| `toolbar`                               | `boolean`                        | Muestra la barra de herramientas (`true`). `toolbar={false}` la oculta.                                       |

## Permisos y comportamiento

| Prop                      | Tipo                                  | Descripción                                                    |
| ------------------------- | ------------------------------------- | -------------------------------------------------------------- |
| `editable`                | `boolean`                             | Atajo de `permissions` add + edit + remove.                    |
| `permissions`             | `{ add, edit, remove, drag, resize }` | Opciones finas; cada una anula a `editable`.                   |
| `draggable` / `resizable` | `boolean`                             | Mover / redimensionar eventos (`true`). Ganan a `permissions`. |
| `recurringDragScope`      | `RecurrenceScope`                     | Ámbito al arrastrar una ocurrencia (`"this"`).                 |
| `selectAllow`             | `(range) => boolean`                  | `false` impide crear sobre ese rango.                          |
| `eventAllow`              | `(next, event) => boolean`            | `false` impide mover/redimensionar.                            |
| `popover`                 | `boolean`                             | Popover de detalle al pulsar un evento.                        |
| `moreLinkAction`          | `"popover" \| "day"`                  | Qué hace «+N más».                                             |
| `undoRedo`                | `boolean \| number`                   | Deshacer/rehacer; un número fija el límite (100 con `true`).   |
| `printable`               | `boolean`                             | Botón de imprimir.                                             |
| `animated`                | `boolean`                             | Animaciones (`true`).                                          |
| `apiRef`                  | `Ref<CalendarApi>`                    | [API imperativa](/es/react/reference/api/).                    |

## Eventos (callbacks)

`onEventClick(event)`, `onEventMove({ event, next })`, `onEventResize({ event, next })` (ver [cancelar](#cancelar-un-movimiento-o-redimensionado)), `onEventAdd(event)`, `onEventEdit(event)`, `onEventRemove(event)` y `onSlotSelect({ start, end, allDay, resourceId? })`.

### Cancelar un movimiento o redimensionado

`onEventMove` y `onEventResize` pueden vetar el cambio. Devuelve `false` para cancelarlo, o devuelve una promesa: el cambio se aplica al momento y se revierte si la promesa resuelve a `false` o se rechaza.

```tsx
<Calendar
  onEventMove={({ next }) =>
    api.reschedule(next.id, next.start).then(
      () => true,
      () => false,
    )
  }
/>;
```

### `event.data` tipado

`Calendar` es genérico sobre el tipo de `event.data`, inferido de `events` o indicado a mano: `<Calendar<{ room: string }> events={events} renderEvent={({ event }) => event.data?.room} />`. Usa `CalendarEvent<MisDatos>` para tus propios arrays.

### Los callbacks no necesitan `useCallback`

El calendario lee callbacks y render props en cada render, así que las funciones en línea son correctas y no causan trabajo extra.

## Render props

`renderEvent`, `renderDayHeader`, `renderToolbar`, `renderEmpty`, `renderEventPopover` y `renderEventForm`. Los contextos están en [Tipos](/es/react/reference/types/).

## Estilo e idioma

| Prop           | Tipo              | Descripción                                         |
| -------------- | ----------------- | --------------------------------------------------- |
| `className`    | `string`          | Clase del contenedor raíz.                          |
| `classNames`   | `ClassNames`      | Clases por [slot](/es/react/reference/classnames/). |
| `labels`       | `Partial<Labels>` | Textos (inglés por defecto).                        |
| `locale`       | `string`          | BCP 47; por defecto el del navegador.               |
| `weekStartsOn` | `WeekDay`         | `0` = domingo (por defecto).                        |
| `hour12`       | `boolean`         | Reloj de 12 horas; por defecto según el locale.     |

## Cuadrícula horaria y mes

| Prop                          | Por defecto                                                             | Descripción                                                                    |
| ----------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `timeGrid`                    | `{ startHour, endHour, hourHeight, slotMinutes, scrollToHour, height }` | Alias agrupado de las props de la cuadrícula horaria. Las props sueltas ganan. |
| `dayStartHour` / `dayEndHour` | `0` / `24`                                                              | Primera y última hora visibles en semana/día.                                  |
| `hourHeight`                  | `48`                                                                    | Píxeles por hora.                                                              |
| `slotMinutes`                 | `30`                                                                    | Salto de arrastre, redimensionado y selección.                                 |
| `scrollToHour`                | `8`                                                                     | Hora a la que se desplaza al abrir.                                            |
| `timeGridHeight`              | `640`                                                                   | Altura máxima (px) de la rejilla con scroll.                                   |
| `maxEventsPerDay`             | `3`                                                                     | Eventos por celda del mes antes de «+N más».                                   |
| `timelineHourWidth`           | `80`                                                                    | Píxeles por hora en el cronograma.                                             |
| `weekends`                    | `true`                                                                  | `false` oculta sábado y domingo.                                               |
| `hiddenDays`                  | —                                                                       | Días de la semana ocultos.                                                     |
| `weekNumbers`                 | `false`                                                                 | Semanas ISO.                                                                   |
| `businessHours`               | —                                                                       | `true`, un objeto o una lista de `BusinessHours`.                              |
| `constrainToBusinessHours`    | `false`                                                                 | Obliga a permanecer dentro del horario.                                        |

## Móvil

| Prop               | Por defecto | Descripción                          |
| ------------------ | ----------- | ------------------------------------ |
| `mobileView`       | —           | Vista en pantallas estrechas.        |
| `mobileBreakpoint` | `640`       | Ancho máximo (px) considerado móvil. |
| `swipeNavigation`  | `true`      | Deslizar para cambiar de periodo.    |

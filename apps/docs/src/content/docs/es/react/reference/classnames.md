---

title: Slots de classNames
description: Todos los slots admitidos.
---

```tsx
<Calendar classNames={{ toolbar: "...", event: "..." }} />;
```

| Zona             | Slots                                                                                             |
| ---------------- | ------------------------------------------------------------------------------------------------- |
| General          | `calendar`, `overlay`, `form`, `popover`                                                          |
| Barra            | `toolbar`, `toolbarTitle`, `toolbarGroup`, `button`, `buttonActive`, `input`                      |
| Mes              | `monthGrid`, `weekdayHeader`, `dayCell`, `dayNumber`, `weekNumber`, `moreLink`                    |
| Semana / día     | `dayHeader`, `timeGrid`, `timeLabel`, `timeSlot`, `allDayRow`, `nowIndicator`, `nonBusinessHours` |
| Año              | `yearGrid`, `yearDay`                                                                             |
| Agenda           | `agenda`, `agendaDay`, `agendaEmpty`                                                              |
| Eventos          | `event`, `eventTitle`, `eventTime`                                                                |
| Capas y recursos | `calendarList`, `resourceCell`, `timeline`                                                        |

## Atributos de datos

| Atributo             | Dónde                                     |
| -------------------- | ----------------------------------------- |
| `data-today`         | Número de día y celdas del día actual.    |
| `data-outside-month` | Celdas fuera del mes.                     |
| `data-non-business`  | Celdas del mes fuera del horario laboral. |
| `data-dragging`      | Evento que se está arrastrando.           |
| `data-all-day`       | Eventos de día completo.                  |

Cada evento define `--event-color` con su color resuelto.

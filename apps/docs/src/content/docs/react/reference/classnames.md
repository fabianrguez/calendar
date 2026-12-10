---

title: classNames slots
description: All supported slots.
---

```tsx
<Calendar classNames={{ toolbar: "...", event: "..." }} />;
```

| Area               | Slots                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------- |
| General            | `calendar`, `overlay`, `form`, `popover`                                                          |
| Toolbar            | `toolbar`, `toolbarTitle`, `toolbarGroup`, `button`, `buttonActive`, `input`                      |
| Month              | `monthGrid`, `weekdayHeader`, `dayCell`, `dayNumber`, `weekNumber`, `moreLink`                    |
| Week / day         | `dayHeader`, `timeGrid`, `timeLabel`, `timeSlot`, `allDayRow`, `nowIndicator`, `nonBusinessHours` |
| Year               | `yearGrid`, `yearDay`                                                                             |
| Agenda             | `agenda`, `agendaDay`, `agendaEmpty`                                                              |
| Events             | `event`, `eventTitle`, `eventTime`                                                                |
| Layers & resources | `calendarList`, `resourceCell`, `timeline`                                                        |

## Data attributes

| Attribute            | Where                                    |
| -------------------- | ---------------------------------------- |
| `data-today`         | Day number and cells of the current day. |
| `data-outside-month` | Cells outside the month.                 |
| `data-non-business`  | Month cells outside business hours.      |
| `data-dragging`      | Event being dragged.                     |
| `data-all-day`       | All-day events.                          |

Each event sets `--event-color` to its resolved color.

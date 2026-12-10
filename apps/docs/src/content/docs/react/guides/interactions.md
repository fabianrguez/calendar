---

title: Interactions
description: Move, resize and select with mouse, touch and keyboard.
---

Interactions use pointer events. On touch you must **press and hold** (~350 ms) to start dragging, so scrolling keeps working. `Esc` cancels.

| Action     | How                                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Move**   | Drag an event to another day (month, "all-day" row) or another slot (week/day). Multi-day bars keep the day you grabbed. |
| **Resize** | Drag the top/bottom edge of a block, or the left/right edge of a bar.                                                    |
| **Select** | Drag over days or slots to create an event in that range (`permissions.add` / `onSlotSelect`).                           |
| **Edit**   | Click the event (`permissions.edit`).                                                                                    |

The time grid auto-scrolls near its edges. Disable with `draggable={false}` and `resizable={false}`.

## Restrictions

Return `false` to prevent an action; the drag preview disappears.

```tsx
<Calendar
  selectAllow={(range) => range.start.getDay() !== 0}
  eventAllow={(next, event) => event.data?.locked !== true}
/>;
```

## Events

`onEventClick`, `onEventMove`, `onEventResize`, `onEventAdd`, `onEventEdit`, `onEventRemove` and `onSlotSelect` report each action. In controlled mode, `onChange` delivers the full updated list.

## Keyboard

- Arrows: move between month cells. `PageUp` / `PageDown` change month and `Enter` creates an event.
- On an event: **Alt + arrows** moves it and **Alt + Shift + arrows** resizes it. It is announced with an `aria-live` region (`labels.eventMoved`).
- In the timeline, **Alt + ↑/↓** moves the event to another resource.
- `Ctrl/Cmd + Z`, `Ctrl + Shift + Z` and `Ctrl + Y` undo and redo if `undoRedo` is enabled.
- `Delete` / `Backspace` on an event removes it if `permissions.remove`.

## Mobile

A quick (< 350 ms) horizontal swipe changes the period (`swipeNavigation`), without interfering with the long-press drag. Resize handles are larger on touch screens.

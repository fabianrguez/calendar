import { useCalendar } from "../context";
import type { CalendarController } from "../types";

/**
 * State and actions of the surrounding `<Calendar>`: view, date, navigation, undo/redo.
 * Use it in components rendered by `renderToolbar`, `renderEvent`, `renderEventPopover`... .
 * Throws outside a `<Calendar>`; use `apiRef` from the outside.
 */
export function useCalendarApi(): CalendarController {
  const c = useCalendar();

  return {
    view: c.view,
    views: c.views,
    date: c.date,
    title: c.title,
    setView: c.setView,
    setDate: c.setDate,
    prev: c.prev,
    next: c.next,
    today: c.today,
    undo: c.undo,
    redo: c.redo,
    canUndo: () => c.canUndo,
    canRedo: () => c.canRedo,
    print: c.print,
  };
}

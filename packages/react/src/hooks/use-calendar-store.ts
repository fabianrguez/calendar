import {
  type CalendarEvent,
  type CalendarStore,
  type CalendarStoreOptions,
  createCalendarStore,
} from "@fabianrguez/calendar-core";
import { useMemo, useRef, useSyncExternalStore } from "react";

export interface UseCalendarStoreResult {
  /** The framework-free store: `addEvent`, `updateEvent`, `removeEvent`, `moveEvent`, `resizeEvent`, `getEventsInRange`… */
  store: CalendarStore;
  events: CalendarEvent[];
  /** Spread it into `<Calendar {...calendarProps} />` to keep the calendar and the store in sync. */
  calendarProps: { events: CalendarEvent[]; onChange: (events: CalendarEvent[]) => void };
}

/**
 * Creates a calendar store once and subscribes the component to it.
 * Use it to change events from outside the calendar (buttons, websockets…) or to persist them with `storage`.
 */
export function useCalendarStore(options: CalendarStoreOptions = {}): UseCalendarStoreResult {
  const ref = useRef<CalendarStore | null>(null);

  ref.current ??= createCalendarStore(options);

  const store = ref.current;
  const events = useSyncExternalStore(store.subscribe, store.getState, store.getState);

  return useMemo(() => ({ store, events, calendarProps: { events, onChange: store.setEvents } }), [store, events]);
}

import { expandEvents } from "./recurrence";
import * as S from "./state";
import { isEventList, isPromise, type StorageAdapter } from "./storage";
import type { CalendarEvent, DateRange, NewEvent } from "./types";

export interface CalendarStoreOptions {
  defaultEvents?: CalendarEvent[];
  storage?: StorageAdapter;
  /** Error loading or saving with `storage`. Defaults to `console.error`. */
  onStorageError?: (error: unknown) => void;
  onChange?: (events: CalendarEvent[]) => void;
  /** Keeps a history for `undo()` / `redo()`. `true` keeps 100 steps; a number sets the limit. */
  undoRedo?: boolean | number;
}

export interface CalendarStore {
  getState(): CalendarEvent[];
  /** Resolves when the initial storage load finishes. */
  ready: Promise<void>;
  setEvents(events: CalendarEvent[]): void;
  subscribe(listener: (events: CalendarEvent[]) => void): () => void;
  addEvent(input: NewEvent): CalendarEvent;
  /** Events overlapping `range` (end exclusive), with recurring series expanded into occurrences. */
  getEventsInRange(range: DateRange): CalendarEvent[];
  updateEvent(id: string, patch: Partial<Omit<CalendarEvent, "id">>): void;
  removeEvent(id: string): void;
  moveEvent(id: string, newStart: Date): void;
  resizeEvent(id: string, newEnd: Date): void;
  /** Needs the `undoRedo` option. */
  undo(): void;
  redo(): void;
  canUndo(): boolean;
  canRedo(): boolean;
}

/** UI- and framework-free events store. */
export function createCalendarStore(options: CalendarStoreOptions = {}): CalendarStore {
  const storage = options.storage;
  const fail = options.onStorageError ?? ((e: unknown) => console.error("[calendar] storage error", e));
  let events = options.defaultEvents ?? [];
  let dirty = false;
  const limit = options.undoRedo === true ? 100 : options.undoRedo || 0;
  let past: CalendarEvent[][] = [];
  let future: CalendarEvent[][] = [];
  let ready: Promise<void> = Promise.resolve();
  const listeners = new Set<(events: CalendarEvent[]) => void>();

  if (storage) {
    try {
      const loaded = storage.load();

      if (isPromise(loaded)) {
        ready = loaded
          .then((l) => {
            // If the user changed something while loading, the change wins.
            if (!dirty && isEventList(l)) apply(l, false);
          })
          .catch(fail);
      } else if (isEventList(loaded)) events = loaded;
    } catch (e) {
      fail(e);
    }
  }

  function apply(next: CalendarEvent[], persist: boolean, history = true) {
    if (next === events) return;

    if (limit && history) {
      past = [...past, events].slice(-limit);
      future = [];
    }

    events = next;

    if (persist) {
      dirty = true;

      try {
        Promise.resolve(storage?.save(events)).catch(fail);
      } catch (e) {
        fail(e);
      }
    }

    options.onChange?.(events);
    for (const l of listeners) l(events);
  }

  const setEvents = (next: CalendarEvent[]) => apply(next, true);

  const travel = (from: CalendarEvent[][], to: CalendarEvent[][]) => {
    const target = from.pop();

    if (!target) return false;
    to.push(events);
    apply(target, true, false);

    return true;
  };

  return {
    getState: () => events,
    ready,
    setEvents,
    subscribe(listener) {
      listeners.add(listener);

      return () => listeners.delete(listener);
    },
    addEvent(input) {
      const next = S.addEvent(events, input);

      setEvents(next);

      return next.at(-1)!;
    },
    getEventsInRange: (range) => expandEvents(events, range).filter((e) => e.start < range.end && e.end > range.start),
    updateEvent(id, patch) {
      const checked = { ...patch };

      if (patch.start !== undefined) checked.start = S.toDate(patch.start, "start");
      if (patch.end !== undefined) checked.end = S.toDate(patch.end, "end");
      setEvents(S.updateEvent(events, id, checked));
    },
    removeEvent: (id) => setEvents(S.removeEvent(events, id)),
    moveEvent: (id, start) => setEvents(S.moveEvent(events, id, start)),
    resizeEvent: (id, end) => setEvents(S.resizeEvent(events, id, end)),
    undo: () => void travel(past, future),
    redo: () => void travel(future, past),
    canUndo: () => past.length > 0,
    canRedo: () => future.length > 0,
  };
}

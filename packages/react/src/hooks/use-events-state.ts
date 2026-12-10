import type { CalendarEvent, StorageAdapter } from "@fabianrguez/calendar-core";
import { useCallback, useEffect, useRef, useState } from "react";

const isList = (v: unknown): v is CalendarEvent[] => Array.isArray(v);
const isPromise = (v: unknown): v is Promise<unknown> => typeof (v as Promise<unknown>)?.then === "function";

export interface EventsState {
  events: CalendarEvent[];
  set: (next: CalendarEvent[]) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}

/** Events state: controlled (`events`) or uncontrolled (`defaultEvents` + optional storage). */
export function useEventsState(opts: {
  events?: CalendarEvent[];
  defaultEvents?: CalendarEvent[];
  storage?: StorageAdapter;
  onStorageError?: (error: unknown) => void;
  onChange?: (events: CalendarEvent[]) => void;
  /** Keep this many undo steps. 0 disables the history. */
  history?: number;
}): EventsState {
  const { events, defaultEvents, storage: storageProp, onStorageError, onChange, history = 0 } = opts;
  const controlled = events !== undefined;
  const storage = controlled ? undefined : storageProp;
  const onChangeRef = useRef(onChange);

  onChangeRef.current = onChange;
  const onErrorRef = useRef(onStorageError);

  onErrorRef.current = onStorageError;
  const fail = useCallback((e: unknown) => (onErrorRef.current ?? console.error)("[calendar] storage error", e), []);
  const dirty = useRef(false);

  const initial = useRef<{ storage?: StorageAdapter; promise: Promise<unknown> } | null>(null);

  const [internal, setInternal] = useState<CalendarEvent[]>(() => {
    try {
      const loaded = storage?.load();

      if (isPromise(loaded)) initial.current = { storage, promise: loaded };
      if (isList(loaded)) return loaded;
    } catch (e) {
      fail(e);
    }

    return defaultEvents ?? [];
  });

  // Async load: if the user changed something while loading, the change wins.
  useEffect(() => {
    if (!storage) return;
    let cancelled = false;
    let loaded: unknown;

    try {
      loaded = initial.current?.storage === storage ? initial.current.promise : storage.load();
    } catch {
      return;
    }

    if (!isPromise(loaded)) return;

    loaded
      .then((l) => {
        if (!cancelled && !dirty.current && isList(l)) setInternal(l);
      })
      .catch(fail);

    return () => {
      cancelled = true;
    };
  }, [storage, fail]);

  const current = controlled ? events : internal;
  const currentRef = useRef(current);

  currentRef.current = current;
  const past = useRef<CalendarEvent[][]>([]);
  const future = useRef<CalendarEvent[][]>([]);
  const [, bump] = useState(0);

  const apply = useCallback(
    (next: CalendarEvent[]) => {
      if (!controlled) {
        dirty.current = true;
        setInternal(next);

        try {
          Promise.resolve(storage?.save(next)).catch(fail);
        } catch (e) {
          fail(e);
        }
      }

      currentRef.current = next;
      onChangeRef.current?.(next);
    },
    [controlled, storage, fail],
  );

  const set = useCallback(
    (next: CalendarEvent[]) => {
      if (history > 0 && next !== currentRef.current) {
        past.current = [...past.current.slice(-(history - 1)), currentRef.current];
        future.current = [];
        bump((n) => n + 1);
      }

      apply(next);
    },
    [apply, history],
  );

  const undo = useCallback(() => {
    const prev = past.current.at(-1);

    if (!prev) return;
    past.current = past.current.slice(0, -1);
    future.current = [...future.current, currentRef.current];
    bump((n) => n + 1);
    apply(prev);
  }, [apply]);

  const redo = useCallback(() => {
    const next = future.current.at(-1);

    if (!next) return;
    future.current = future.current.slice(0, -1);
    past.current = [...past.current, currentRef.current];
    bump((n) => n + 1);
    apply(next);
  }, [apply]);

  return { events: current, set, undo, redo, canUndo: past.current.length > 0, canRedo: future.current.length > 0 };
}

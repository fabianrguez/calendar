import { type CalendarEvent, minutesIntoDay } from "@fabianrguez/calendar-core";
import { type PointerEvent as ReactPointerEvent, useCallback, useEffect, useRef, useState } from "react";
import {
  computePreview,
  grabOffsetDays,
  type Interaction,
  type Preview,
  samePreview,
  type Target,
} from "../interactions";
import { fromInputValue } from "../utils";

const MOUSE_THRESHOLD = 4;
const TOUCH_MOVE_CANCEL = 8;
const LONG_PRESS_MS = 350;
const EDGE = 28;

export interface InteractionOptions {
  slot: number;
  startHour: number;
  hourHeight: number;
  disableDrag: boolean;
  disableResize: boolean;
  allowAdd: boolean;
  /** Return false to make the position under the pointer an invalid drop. */
  allow?: (init: Interaction, preview: Preview) => boolean;
  onMove: (event: CalendarEvent, preview: Preview) => void;
  onResize: (event: CalendarEvent, preview: Preview) => void;
  onSelect: (preview: Preview) => void;
}

interface Session {
  init: Interaction;
  pointerId: number;
  x0: number;
  y0: number;
  x: number;
  y: number;
  touch: boolean;
  active: boolean;
  anchor: Target | null;
  scroller: HTMLElement | null;
  preview: Preview | null;
  timer?: ReturnType<typeof setTimeout>;
  tick?: ReturnType<typeof setInterval>;
}

/** Resolves the calendar cell under a viewport point (cells carry `data-cal-target` + `data-date`). */
function resolveTarget(x: number, y: number, startHour: number, hourHeight: number): Target | null {
  const el = document.elementFromPoint?.(x, y)?.closest<HTMLElement>("[data-cal-target]");
  const date = el?.dataset.date ? fromInputValue(el.dataset.date) : null;

  if (!el || !date) return null;
  const kind = el.dataset.calTarget as Target["kind"];

  if (kind !== "time") return { kind, date };
  const rect = el.getBoundingClientRect();

  // Timeline rows run left to right and carry their own scale.
  if (el.dataset.calAxis === "x") {
    const hourWidth = Number(el.dataset.hourWidth);
    const start = Number(el.dataset.startHour);

    return {
      kind,
      date,
      minutes: start * 60 + ((x - rect.left) / hourWidth) * 60,
      resourceId: el.dataset.resource || undefined,
    };
  }

  return { kind, date, minutes: startHour * 60 + ((y - rect.top) / hourHeight) * 60 };
}

/**
 * Pointer-based move / resize / range-select (mouse, pen and touch).
 * Mouse starts after a few pixels of movement; touch starts after a long press so scrolling keeps working.
 */
export function useInteractions(options: InteractionOptions) {
  const optsRef = useRef(options);

  optsRef.current = options;
  const [state, setState] = useState<{ init: Interaction; preview: Preview | null } | null>(null);
  const session = useRef<Session | null>(null);
  const cleanupRef = useRef<() => void>(() => {});
  const ignoreClick = useRef(false);

  useEffect(() => () => cleanupRef.current(), []);

  // Registered up front (not on pointerdown): browsers decide whether a touch can be cancelled when it starts.
  useEffect(() => {
    const onTouchMove = (ev: TouchEvent) => {
      if (session.current?.active && ev.cancelable) ev.preventDefault();
    };

    return () => window.removeEventListener("touchmove", onTouchMove);
  }, []);

  const begin = useCallback((init: Interaction, e: ReactPointerEvent) => {
    const o = optsRef.current;

    if (session.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    if (init.type === "move" && o.disableDrag) return;
    if (init.type === "resize" && o.disableResize) return;
    if (init.type === "select" && !o.allowAdd) return;

    const t0 = resolveTarget(e.clientX, e.clientY, o.startHour, o.hourHeight);
    let anchor: Target | null = null;

    if (init.type === "select") {
      if (!t0) return;
      anchor = t0;
    } else if (init.type === "move") {
      const ev = init.event;
      const durationMin = Math.max(0, (ev.end.getTime() - ev.start.getTime()) / 60_000);
      const sameDay = t0?.kind === "time" && t0.date.toDateString() === ev.start.toDateString();

      init = {
        ...init,
        grabDays: grabOffsetDays(ev, t0),
        grabMinutes: sameDay ? Math.min(Math.max((t0!.minutes ?? 0) - minutesIntoDay(ev.start), 0), durationMin) : 0,
      };
    }

    const s: Session = {
      init,
      pointerId: e.pointerId,
      x0: e.clientX,
      y0: e.clientY,
      x: e.clientX,
      y: e.clientY,
      touch: e.pointerType === "touch",
      active: false,
      anchor,
      preview: null,
      scroller: (e.target as HTMLElement).closest<HTMLElement>("[data-cal-scroll]"),
    };

    session.current = s;

    const update = () => {
      const o2 = optsRef.current;
      const target = resolveTarget(s.x, s.y, o2.startHour, o2.hourHeight);

      if (!target) return;
      let preview = computePreview(s.init, s.anchor, target, o2.slot);

      if (preview && o2.allow && !o2.allow(s.init, preview)) preview = null;
      if (samePreview(preview, s.preview)) return;
      s.preview = preview;
      setState({ init: s.init, preview });
    };

    const activate = () => {
      if (s.active) return;
      s.active = true;
      setState({ init: s.init, preview: null });
      update();

      // Keep scrolling the time grid while the pointer rests near its edge.
      if (s.scroller) {
        s.tick = setInterval(() => {
          const r = s.scroller!.getBoundingClientRect();
          const dy = s.y < r.top + EDGE ? -12 : s.y > r.bottom - EDGE ? 12 : 0;
          const dx = s.x < r.left + EDGE ? -12 : s.x > r.right - EDGE ? 12 : 0;

          if (!dy && !dx) return;
          if (dy) s.scroller!.scrollTop += dy;
          if (dx && s.scroller!.scrollWidth > s.scroller!.clientWidth) s.scroller!.scrollLeft += dx;
          update();
        }, 16);
      }
    };

    if (s.touch) s.timer = setTimeout(activate, LONG_PRESS_MS);

    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== s.pointerId) return;
      s.x = ev.clientX;
      s.y = ev.clientY;

      if (!s.active) {
        const dist = Math.hypot(s.x - s.x0, s.y - s.y0);

        if (s.touch) {
          if (dist > TOUCH_MOVE_CANCEL) finish(false);
        } else if (dist > MOUSE_THRESHOLD) activate();

        return;
      }

      update();
    };

    const onUp = (ev: PointerEvent) => {
      if (ev.pointerId !== s.pointerId) return;
      s.x = ev.clientX;
      s.y = ev.clientY;
      finish(true);
    };

    const onCancel = (ev: PointerEvent) => ev.pointerId === s.pointerId && finish(false);
    const onKey = (ev: KeyboardEvent) => ev.key === "Escape" && finish(false);
    const onContextMenu = (ev: Event) => s.touch && ev.preventDefault();

    function finish(commit: boolean) {
      if (session.current !== s) return;
      session.current = null;
      cleanupRef.current = () => {};
      clearTimeout(s.timer);
      clearInterval(s.tick);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("contextmenu", onContextMenu);
      setState(null);
      if (!s.active) return;
      // The click that follows pointerup must not open the form / fire onEventClick.
      ignoreClick.current = true;
      setTimeout(() => (ignoreClick.current = false), 0);
      if (!commit || !s.preview) return;
      const o2 = optsRef.current;

      if (s.init.type === "move") o2.onMove(s.init.event, s.preview);
      else if (s.init.type === "resize") o2.onResize(s.init.event, s.preview);
      else o2.onSelect(s.preview);
    }

    cleanupRef.current = () => finish(false);

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey);
    window.addEventListener("contextmenu", onContextMenu);
  }, []);

  const consumeClick = useCallback(() => ignoreClick.current, []);

  return {
    begin,
    consumeClick,
    interacting: !!state,
    preview: state?.preview ?? null,
    init: state?.init ?? null,
  };
}

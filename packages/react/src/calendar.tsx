import {
  addDays,
  type CalendarEvent,
  type CalendarView,
  defaultLabels,
  type EventData,
  eventUtils,
  getVisibleRange,
  isRangeInBusinessHours,
  navigate,
  normalizeBusinessHours,
  type RecurrenceScope,
  type SlotSelectEvent,
  startOfDay,
  type WeekDay,
} from "@fabianrguez/calendar-core";
import { type KeyboardEvent, type TouchEvent, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { AgendaView } from "./agenda-view";
import { AnimationStyles } from "./animations";
import { CalendarList } from "./calendar-list";
import { CalendarContext, type CalendarContextValue, useCalendar } from "./context";
import { EventForm } from "./event-form";
import { EventPopoverContent } from "./event-popover";
import { formatEventTime } from "./format";
import { useControllable } from "./hooks/use-controllable";
import { useDevWarnings } from "./hooks/use-dev-warnings";
import { useEventsState } from "./hooks/use-events-state";
import { useInteractions } from "./hooks/use-interactions";
import type { Interaction, Preview } from "./interactions";
import { MonthView } from "./month-view";
import { Popover } from "./popover";
import { PrintStyles } from "./print-styles";
import { TimeGridView } from "./time-grid-view";
import { TimelineView } from "./timeline-view";
import { rangeTitle, Toolbar, useViewTitle } from "./toolbar";
import type {
  CalendarApi,
  CalendarProps,
  CustomViewContext,
  EventFormRenderContext,
  ResolvedCalendarProps,
  ViewId,
} from "./types";
import { cn, toInputValue } from "./utils";
import { YearView } from "./year-view";

const NO_VIEWS = {};
const ALL_VIEWS: ViewId[] = ["month", "week", "day", "agenda"];
const WITH_TIMELINE: ViewId[] = [...ALL_VIEWS, "timeline"];

const DEFAULT_COLOR = "#3b82f6";
const NO_CALENDARS: NonNullable<CalendarProps["calendars"]> = [];
const NO_RESOURCES: NonNullable<CalendarProps["resources"]> = [];

type PopoverState = { kind: "event"; event: CalendarEvent; rect: DOMRect } | { kind: "more"; day: Date; rect: DOMRect };
type FormState = { event: CalendarEvent | null; initial: EventFormRenderContext["initial"] };

function resolveGroups(p: CalendarProps): ResolvedCalendarProps {
  const perm = { add: p.editable, edit: p.editable, remove: p.editable, ...p.permissions };
  const grid = p.timeGrid ?? {};

  return {
    ...p,
    allowAdd: perm.add,
    allowEdit: perm.edit,
    allowRemove: perm.remove,
    draggable: p.draggable ?? perm.drag,
    resizable: p.resizable ?? perm.resize,
    dayStartHour: p.dayStartHour ?? grid.startHour,
    dayEndHour: p.dayEndHour ?? grid.endHour,
    hourHeight: p.hourHeight ?? grid.hourHeight,
    slotMinutes: p.slotMinutes ?? grid.slotMinutes,
    scrollToHour: p.scrollToHour ?? grid.scrollToHour,
    timeGridHeight: p.timeGridHeight ?? grid.height,
  };
}

export function Calendar<TData = EventData>(rawProps: CalendarProps<TData>) {
  const props = resolveGroups(rawProps as unknown as CalendarProps);
  const {
    events: eventsProp,
    defaultEvents,
    storage,
    onStorageError,
    onChange,
    view: viewProp,
    defaultView = "month",
    onViewChange,
    date: dateProp,
    defaultDate,
    onDateChange,
    views: viewsProp,
    className,
    classNames = {},
    labels: labelsProp,
    locale,
    hour12,
    weekStartsOn = 0,
    toolbar = true,
    calendarList = true,
    animated = true,
    allowAdd = false,
    allowEdit = false,
    allowRemove = false,
    draggable = true,
    resizable = true,
  } = props;
  const disableDrag = !draggable;
  const disableResize = !resizable;

  useDevWarnings(props);

  const labels = { ...defaultLabels, ...labelsProp, views: { ...defaultLabels.views, ...labelsProp?.views } };
  const eventsState = useEventsState({
    events: eventsProp,
    defaultEvents,
    storage,
    onStorageError,
    onChange,
    history: props.undoRedo ? (typeof props.undoRedo === "number" ? props.undoRedo : 100) : 0,
  });

  const { events, set: setEvents, undo, redo } = eventsState;
  const calendars = props.calendars ?? NO_CALENDARS;
  const resources = props.resources ?? NO_RESOURCES;
  const views = viewsProp ?? (resources.length ? WITH_TIMELINE : ALL_VIEWS);

  const [hiddenCalendars, setHiddenCalendars] = useState(() =>
    calendars.filter((c) => c.visible === false).map((c) => c.id),
  );

  const toggleCalendar = (id: string, visible: boolean) => {
    setHiddenCalendars((prev) => (visible ? prev.filter((x) => x !== id) : [...new Set([...prev, id])]));
    props.onCalendarVisibilityChange?.(id, visible);
  };

  const colorOf = (event: CalendarEvent) =>
    event.color ??
    calendars.find((c) => c.id === event.calendarId)?.color ??
    resources.find((r) => r.id === event.resourceId)?.color ??
    DEFAULT_COLOR;

  const [initialDate] = useState(() => defaultDate ?? new Date());
  const [date, setDate] = useControllable(dateProp, initialDate, onDateChange);
  const [view, setView] = useControllable(viewProp, views.includes(defaultView) ? defaultView : views[0], onViewChange);
  const [form, setForm] = useState<FormState | null>(null);

  const dayCount = Math.min(Math.max(props.dayCount ?? 3, 1), 14);
  const customViews = props.customViews;
  const custom = customViews && Object.hasOwn(customViews, view) ? customViews[view] : undefined;

  const rangeOf = (v: ViewId) =>
    customViews && Object.hasOwn(customViews, v)
      ? customViews[v].range(date, { weekStartsOn })
      : getVisibleRange(v as CalendarView, date, weekStartsOn, props.agendaDays ?? 30, dayCount);

  const hiddenDays = useMemo<WeekDay[]>(
    () => [...new Set([...(props.weekends === false ? [0, 6] : []), ...(props.hiddenDays ?? [])])] as WeekDay[],
    [props.weekends, props.hiddenDays],
  );

  const businessHours = useMemo(() => normalizeBusinessHours(props.businessHours), [props.businessHours]);
  const [pop, setPop] = useState<PopoverState | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const pendingFocus = useRef<string | null>(null);

  // Recurring events are expanded around the visible range; the stored series stays in `events`.
  const expanded = useMemo(() => {
    const range = rangeOf(view);

    const shown = hiddenCalendars.length
      ? events.filter((e) => !e.calendarId || !hiddenCalendars.includes(e.calendarId))
      : events;

    return eventUtils.expandEvents(shown, { start: addDays(range.start, -7), end: addDays(range.end, 7) });
  }, [events, hiddenCalendars, date, view, weekStartsOn, props.agendaDays, dayCount]);

  const find = (id: string) => expanded.find((e) => e.id === id);
  const dragScope = props.recurringDragScope ?? "this";

  const patchEvent = (
    event: CalendarEvent,
    patch: Partial<Omit<CalendarEvent, "id">>,
    scope: RecurrenceScope = "all",
  ) =>
    event.seriesId
      ? eventUtils.updateOccurrence(events, event, patch, scope)
      : eventUtils.updateEvent(events, event.id, patch);

  const unchanged = (a: CalendarEvent, p: Preview) =>
    a.start.getTime() === p.start.getTime() &&
    a.end.getTime() === p.end.getTime() &&
    !!a.allDay === p.allDay &&
    (view !== "timeline" || a.resourceId === p.resourceId);

  // `false` cancels the change; a promise applies it now and reverts if it resolves to `false` or rejects.
  const commit = (
    event: CalendarEvent,
    patch: Partial<Omit<CalendarEvent, "id">>,
    result: void | boolean | Promise<void | boolean>,
  ) => {
    if (result === false) return;
    const previous = events;

    setEvents(patchEvent(event, patch, dragScope));

    if (result && typeof (result as Promise<unknown>).then === "function") {
      (result as Promise<void | boolean>).then(
        (ok) => ok === false && setEvents(previous),
        () => setEvents(previous),
      );
    }
  };

  const moveEvent = (event: CalendarEvent, p: Preview) => {
    if (unchanged(event, p)) return;
    const patch = {
      start: p.start,
      end: p.end,
      allDay: p.allDay,
      ...(view === "timeline" && { resourceId: p.resourceId }),
    };

    commit(event, patch, props.onEventMove?.({ event, next: { ...event, ...patch } }));
  };

  const resizeEvent = (event: CalendarEvent, p: Preview) => {
    if (unchanged(event, p)) return;
    const patch = { start: p.start, end: p.end };

    commit(event, patch, props.onEventResize?.({ event, next: { ...event, ...patch } }));
  };

  const selectRange = (p: Preview) => {
    const slot = { start: p.start, end: p.end, allDay: p.allDay, resourceId: p.resourceId };

    props.onSlotSelect?.(slot);
    if (allowAdd) setForm({ event: null, initial: slot });
  };

  const rangeAllowed = (
    init: Pick<Interaction, "type"> & { event?: CalendarEvent },
    p: { start: Date; end: Date; allDay: boolean; resourceId?: string },
  ) => {
    const range = { start: p.start, end: p.end, allDay: p.allDay, resourceId: p.resourceId };

    if (props.constrainToBusinessHours && !isRangeInBusinessHours(businessHours, p.start, p.end, p.allDay))
      return false;

    if (init.type === "select") return props.selectAllow?.(range) !== false;

    return props.eventAllow?.(range, init.event!) !== false;
  };

  const nudgeEvent: CalendarContextValue["nudgeEvent"] = (event, key, resize) => {
    const slot = props.slotMinutes ?? 30;
    const timeline = view === "timeline";
    const timeView = view === "week" || view === "day" || view === "days" || timeline;
    const timed = timeView && !event.allDay && !eventUtils.isBarEvent(event);
    const dir = key === "ArrowLeft" || key === "ArrowUp" ? -1 : 1;
    const horizontal = key === "ArrowLeft" || key === "ArrowRight";
    const minutes = (d: Date) => new Date(d.getTime() + dir * slot * 60_000);

    const shift = (d: Date) =>
      timeline || (!horizontal && timed) ? minutes(d) : horizontal ? addDays(d, dir) : addDays(d, dir * 7);

    let next: Preview;

    if (timeline && !horizontal) {
      // Up / down moves the event to the previous / next resource row.
      if (resize || disableDrag) return;
      const ids = resources.map((r) => r.id);
      const from = ids.indexOf(event.resourceId ?? "");
      const to = Math.min(Math.max(from + dir, 0), ids.length - 1);

      if (to === from) return;
      next = { start: event.start, end: event.end, allDay: !!event.allDay, mode: "move", resourceId: ids[to] };
    } else if (resize) {
      if (disableResize) return;
      const min = event.allDay || !timed ? addDays(event.start, 1) : new Date(event.start.getTime() + slot * 60_000);
      const end = shift(eventUtils.effectiveEnd(event));

      next = {
        start: event.start,
        end: new Date(Math.max(end.getTime(), min.getTime())),
        allDay: !!event.allDay,
        mode: "resize",
      };
    } else {
      if (disableDrag) return;
      const start = shift(event.start);

      next = {
        ...eventUtils.shiftEvent(event, start),
        allDay: !!event.allDay,
        mode: "move",
        resourceId: event.resourceId,
      };
    }

    if (!rangeAllowed({ type: resize ? "resize" : "move", event }, next)) return;
    (resize ? resizeEvent : moveEvent)(event, next);

    setAnnouncement(
      labels.eventMoved(
        event.title,
        next.start.toLocaleString(locale, { dateStyle: "full", timeStyle: event.allDay ? undefined : "short" }),
      ),
    );

    requestAnimationFrame(() =>
      document.querySelector<HTMLElement>(`[data-event-id="${CSS.escape(event.id)}"]`)?.focus(),
    );
  };

  const interactions = useInteractions({
    allow: rangeAllowed,
    slot: props.slotMinutes ?? 30,
    startHour: props.dayStartHour ?? 0,
    hourHeight: props.hourHeight ?? 48,
    disableDrag,
    disableResize,
    allowAdd,
    onMove: moveEvent,
    onResize: resizeEvent,
    onSelect: selectRange,
  });

  const { preview, init: activeInit } = interactions;
  const dragEvent = activeInit?.type === "move" ? (find(activeInit.event.id) ?? activeInit.event) : null;

  // Resizing is shown live on the event itself.
  const shownEvents = useMemo(() => {
    if (activeInit?.type !== "resize" || !preview) return expanded;
    const id = activeInit.event.id;

    return expanded.map((e) => (e.id === id ? { ...e, start: preview.start, end: preview.end } : e));
  }, [expanded, activeInit, preview]);

  const clickEvent: CalendarContextValue["clickEvent"] = (event, anchor) => {
    props.onEventClick?.(event);

    if (props.popover && anchor) setPop({ kind: "event", event, rect: anchor.getBoundingClientRect() });
    else if (allowEdit) setForm({ event, initial: { start: event.start, end: event.end, allDay: event.allDay } });
  };

  const showMore: CalendarContextValue["showMore"] = (day, anchor) =>
    setPop({ kind: "more", day, rect: anchor.getBoundingClientRect() });

  const focusDay = (day: Date) => {
    pendingFocus.current = toInputValue(day, true);

    if (startOfDay(day).getTime() !== startOfDay(date).getTime()) setDate(day);
    else focusPending();
  };

  const focusPending = () => {
    const key = pendingFocus.current;

    if (!key) return;
    const el = document.querySelector<HTMLElement>(`[data-cal-target="day"][data-date="${key}"]`);

    if (el) {
      pendingFocus.current = null;
      el.focus();
    }
  };

  useEffect(focusPending, [date, view]);

  const rangeStart = rangeOf(view);
  const rangeKey = `${view}-${rangeStart.start.getTime()}-${rangeStart.end.getTime()}`;
  const onRangeChange = useRef(props.onRangeChange);

  onRangeChange.current = props.onRangeChange;

  useEffect(() => {
    onRangeChange.current?.({ start: rangeStart.start, end: rangeStart.end, view });
  }, [rangeKey]);

  const rootRef = useRef<HTMLDivElement>(null);

  const print = () => {
    const root = rootRef.current;

    if (!root || typeof window.print !== "function") return;
    root.setAttribute("data-cal-printing", "");
    document.body.setAttribute("data-cal-printing", "");

    const done = () => {
      root.removeAttribute("data-cal-printing");
      document.body.removeAttribute("data-cal-printing");
      window.removeEventListener("afterprint", done);
    };

    window.addEventListener("afterprint", done);
    window.print();
  };

  const agendaDays = props.agendaDays ?? 30;
  const go = (direction: -1 | 1) =>
    setDate(
      custom ? custom.navigate(date, direction) : navigate(view as CalendarView, date, direction, agendaDays, dayCount),
    );

  const builtInTitle = useViewTitle(
    custom ? "week" : (view as CalendarView),
    date,
    weekStartsOn,
    locale,
    agendaDays,
    dayCount,
  );

  const title = custom ? (custom.title?.(date, locale) ?? rangeTitle(rangeStart, locale)) : builtInTitle;

  useImperativeHandle(
    props.apiRef,
    (): CalendarApi => ({
      undo,
      redo,
      canUndo: () => eventsState.canUndo,
      canRedo: () => eventsState.canRedo,
      print,
      prev: () => go(-1),
      next: () => go(1),
      today: () => setDate(new Date()),
    }),
  );

  // Tell screen reader users what a navigation or view change showed (not on first render).
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;

      return;
    }

    setAnnouncement(labels.periodChanged(title));
  }, [rangeKey]);

  // Narrow screens switch to `mobileView` and back.
  const viewRef = useRef(view);
  const desktopView = useRef<ViewId | null>(null);

  viewRef.current = view;

  useEffect(() => {
    if (!props.mobileView || viewProp !== undefined || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia(`(max-width: ${props.mobileBreakpoint ?? 640}px)`);
    const mobile = props.mobileView;

    const apply = () => {
      if (mq.matches) {
        if (viewRef.current !== mobile) {
          desktopView.current = viewRef.current;
          setView(mobile);
        }
      } else if (desktopView.current) {
        setView(desktopView.current);
        desktopView.current = null;
      }
    };

    apply();
    mq.addEventListener("change", apply);

    return () => mq.removeEventListener("change", apply);
  }, [props.mobileView, props.mobileBreakpoint, viewProp, setView]);

  // A quick horizontal flick goes to the previous / next period; slower presses stay for drag and select.
  const swipe = useRef<{ x: number; y: number; t: number } | null>(null);

  const onTouchStart = (e: TouchEvent<HTMLElement>) => {
    const t = e.touches[0];

    swipe.current = e.touches.length === 1 ? { x: t.clientX, y: t.clientY, t: Date.now() } : null;
  };

  const onTouchEnd = (e: TouchEvent<HTMLElement>) => {
    const start = swipe.current;

    swipe.current = null;
    if (!start || props.swipeNavigation === false || interactions.interacting) return;
    if ((e.target as HTMLElement).closest("[data-cal-timeline], [data-cal-popover]")) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;

    if (Date.now() - start.t < 350 && Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 2) go(dx < 0 ? 1 : -1);
  };

  const onRootKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (!props.undoRedo || !(e.ctrlKey || e.metaKey)) return;
    const el = e.target as HTMLElement;

    if (el.closest("input, textarea, select, [contenteditable='true']")) return;
    const key = e.key.toLowerCase();

    if (key === "z" && !e.shiftKey) undo();
    else if ((key === "z" && e.shiftKey) || key === "y") redo();
    else return;

    e.preventDefault();
  };

  const selectSlot = (slot: SlotSelectEvent) => {
    if (!rangeAllowed({ type: "select" }, slot)) return;
    props.onSlotSelect?.(slot);
    if (allowAdd) setForm({ event: null, initial: slot });
  };

  const updateEvent: CalendarContextValue["updateEvent"] = (event, patch, scope) => {
    setEvents(patchEvent(event, patch, scope));
    props.onEventEdit?.({ ...event, ...patch });
  };

  const removeEvent: CalendarContextValue["removeEvent"] = (event, scope = "all") => {
    setEvents(
      event.seriesId ? eventUtils.removeOccurrence(events, event, scope) : eventUtils.removeEvent(events, event.id),
    );

    props.onEventRemove?.(event);
    setForm(null);
    setPop(null);
  };

  const submitForm: EventFormRenderContext["submit"] = (values, options) => {
    if (!form) return;

    if (form.event) {
      if (allowEdit) updateEvent(form.event, values, options?.scope);
    } else {
      const next = eventUtils.addEvent(events, values as Parameters<typeof eventUtils.addEvent>[1]);

      setEvents(next);
      props.onEventAdd?.(next.at(-1)!);
    }

    setForm(null);
  };

  const renderPopover = () => {
    if (!pop) return null;
    const close = () => setPop(null);

    if (pop.kind === "more") {
      const list = eventUtils.eventsOnDay(shownEvents, pop.day);

      return (
        <Popover
          anchor={pop.rect}
          onClose={close}
          label={pop.day.toLocaleDateString(locale, { dateStyle: "full" })}
          className={classNames.popover}
        >
          <div className="mb-2 flex items-center justify-between font-semibold">
            {pop.day.toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" })}
            <button
              type="button"
              aria-label={labels.close}
              onClick={close}
              className="rounded px-1 text-lg leading-none text-slate-400 hover:bg-slate-100"
            >
              ×
            </button>
          </div>
          <div className="flex max-h-64 flex-col gap-1 overflow-auto">
            {list.map((e) => (
              <PopoverRow
                key={e.id}
                event={e}
                onPick={(el) => {
                  props.onEventClick?.(e);

                  if (props.popover) setPop({ kind: "event", event: e, rect: el.getBoundingClientRect() });
                  else {
                    close();
                    if (allowEdit) setForm({ event: e, initial: { start: e.start, end: e.end, allDay: e.allDay } });
                  }
                }}
              />
            ))}
          </div>
        </Popover>
      );
    }

    const event = find(pop.event.id) ?? pop.event;

    const pctx = {
      event,
      anchor: pop.rect,
      close,
      labels,
      classNames,
      timeLabel: formatEventTime(event, locale, hour12),
      color: colorOf(event),
      edit: allowEdit
        ? () => {
            close();
            setForm({ event, initial: { start: event.start, end: event.end, allDay: event.allDay } });
          }
        : undefined,
      remove: allowRemove
        ? () => {
            removeEvent(event, "this");
            close();
          }
        : undefined,
    };

    return (
      <Popover anchor={pop.rect} onClose={close} label={event.title} className={classNames.popover}>
        {props.renderEventPopover ? props.renderEventPopover(pctx) : <EventPopoverContent {...pctx} />}
      </Popover>
    );
  };

  const customCtx: CustomViewContext = {
    events: shownEvents.filter((e) => e.start < rangeStart.end && e.end > rangeStart.start),
    range: rangeStart,
    date,
    locale,
    weekStartsOn,
    labels,
    classNames,
    setDate,
    setView,
    colorOf,
    clickEvent,
    selectSlot,
  };

  const ctx: CalendarContextValue = {
    labels,
    locale,
    hour12,
    classNames,
    weekStartsOn,
    events: shownEvents,
    date,
    view,
    views,
    customViews: customViews ?? NO_VIEWS,
    setView,
    setDate,
    title,
    prev: () => go(-1),
    next: () => go(1),
    today: () => setDate(new Date()),
    allowAdd,
    allowEdit,
    allowRemove,
    disableDrag,
    disableResize,
    props,
    resources,
    calendars,
    hiddenCalendars,
    toggleCalendar,
    colorOf,
    undoRedo: !!props.undoRedo,
    canUndo: eventsState.canUndo,
    canRedo: eventsState.canRedo,
    undo,
    redo,
    printable: !!props.printable,
    print,
    draggingId: dragEvent?.id ?? null,
    dragEvent,
    preview: preview?.mode === "resize" ? null : preview,
    interacting: interactions.interacting,
    begin: interactions.begin,
    consumeClick: interactions.consumeClick,
    clickEvent,
    showMore,
    nudgeEvent,
    focusDay,
    hiddenDays,
    businessHours,
    weekNumbers: !!props.weekNumbers,
    dayCount,
    selectSlot,
    updateEvent,
    removeEvent,
  };

  return (
    <CalendarContext.Provider value={ctx}>
      {animated && <AnimationStyles />}
      <PrintStyles />
      <div
        ref={rootRef}
        data-cal-root
        role="region"
        aria-label={title}
        onKeyDown={onRootKeyDown}
        data-cal-animated={animated || undefined}
        data-interacting={interactions.interacting || undefined}
        className={cn(
          "flex flex-col overflow-hidden data-[interacting]:select-none rounded-[calc(var(--cal-radius,0.375rem)*1.5)] border border-slate-200 bg-white text-slate-800",
          classNames.calendar,
          className,
        )}
      >
        <div
          aria-hidden
          data-title={title}
          className="hidden px-3 py-2 text-lg font-semibold before:content-[attr(data-title)] print:block"
        />
        {toolbar && <Toolbar />}
        {calendars.length > 0 && calendarList && <CalendarList />}
        <div
          key={`${view}-${rangeOf(view).start.getTime()}`}
          className="cal-view"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {view === "month" && <MonthView />}
          {view === "week" && <TimeGridView mode="week" />}
          {view === "day" && <TimeGridView mode="day" />}
          {view === "days" && <TimeGridView mode="days" />}
          {view === "year" && <YearView />}
          {view === "agenda" && <AgendaView />}
          {view === "timeline" && <TimelineView />}
          {custom?.render(customCtx)}
        </div>
        <div role="status" aria-live="polite" className="sr-only">
          {announcement}
        </div>
      </div>
      {pop && renderPopover()}
      {form &&
        (() => {
          const fctx: EventFormRenderContext = {
            event: form.event,
            initial: form.initial,
            submit: submitForm,
            cancel: () => setForm(null),
            remove: form.event && allowRemove ? (scope) => removeEvent(form.event!, scope) : undefined,
            labels,
            classNames,
            calendars: calendars.length ? calendars : undefined,
            resources: resources.length ? resources : undefined,
          };

          return props.renderEventForm ? props.renderEventForm(fctx) : <EventForm {...fctx} animated={animated} />;
        })()}
    </CalendarContext.Provider>
  );
}

function PopoverRow({ event, onPick }: { event: CalendarEvent; onPick: (el: HTMLElement) => void }) {
  const c = useCalendar();

  return (
    <button
      type="button"
      onClick={(e) => onPick(e.currentTarget)}
      className="flex items-center gap-2 rounded px-1.5 py-1 text-left text-xs hover:bg-slate-100"
    >
      <span className="size-2.5 shrink-0 rounded-sm" style={{ background: c.colorOf(event) }} />
      <span className="min-w-0 flex-1 truncate font-medium">{event.title}</span>
      <span className="shrink-0 text-slate-500">{formatEventTime(event, c.locale, c.hour12)}</span>
    </button>
  );
}

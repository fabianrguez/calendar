import type {
  BusinessHours,
  CalendarEvent,
  CalendarSource,
  CalendarView,
  ClassNames,
  EventData,
  EventMoveEvent,
  EventResizeEvent,
  Labels,
  RecurrenceScope,
  Resource,
  SlotSelectEvent,
  StorageAdapter,
  WeekDay,
} from "@fabianrguez/calendar-core";
import type { ReactNode, Ref } from "react";

export type {
  BusinessHours,
  CalendarEvent,
  CalendarSource,
  CalendarView,
  ClassNames,
  ClassSlot,
  DateRange,
  EventMoveEvent,
  EventResizeEvent,
  Labels,
  RecurrenceFrequency,
  RecurrenceRule,
  RecurrenceScope,
  Resource,
  SlotSelectEvent,
  StorageAdapter,
  WeekDay,
} from "@fabianrguez/calendar-core";

/** Imperative handle, see `CalendarProps.apiRef`. */
export interface CalendarApi {
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
  /** Prints only the calendar (the rest of the page is hidden). */
  print: () => void;
  prev: () => void;
  next: () => void;
  today: () => void;
}

/** A built-in view name or the id of one of your `customViews`. */
export type ViewId = CalendarView | (string & {});

export interface CustomViewContext {
  /** Events (recurrences expanded) that overlap `range`, with hidden calendars already filtered out. */
  events: CalendarEvent[];
  /** Visible range as returned by `range()`. `end` is exclusive. */
  range: { start: Date; end: Date };
  date: Date;
  locale?: string;
  weekStartsOn: WeekDay;
  labels: Labels;
  classNames: ClassNames;
  setDate: (date: Date) => void;
  setView: (view: ViewId) => void;
  /** Color of an event: its own, else its calendar's, else its resource's. */
  colorOf: (event: CalendarEvent) => string;
  /** Opens the event the way a click on a built-in view does (popover and `onEventClick`). */
  clickEvent: (event: CalendarEvent, anchor?: HTMLElement) => void;
  /** Starts the "new event" flow (`onSlotSelect` and the form) for the given range. */
  selectSlot: (slot: SlotSelectEvent) => void;
}

/** Defines a view: what it shows, how it navigates and how it renders. */
export interface CustomView {
  /** Toolbar button text. */
  label: string;
  /** Visible range for a reference date. `end` is exclusive. */
  range: (date: Date, options: { weekStartsOn: WeekDay }) => { start: Date; end: Date };
  /** Reference date after pressing previous (-1) or next (1). */
  navigate: (date: Date, direction: -1 | 1) => Date;
  /** Toolbar title. Defaults to the range as "1 Mar – 7 Mar 2025". */
  title?: (date: Date, locale?: string) => string;
  render: (ctx: CustomViewContext) => ReactNode;
}

/** Returned by `useCalendarApi()`: the `apiRef` handle plus the current view and date. */
export interface CalendarController extends CalendarApi {
  view: ViewId;
  views: ViewId[];
  date: Date;
  /** Title of the visible period. */
  title: string;
  setView: (view: ViewId) => void;
  setDate: (date: Date) => void;
}

export interface EventActions<TData = EventData> {
  /** On recurring events `scope` defaults to `"all"`. */
  update: (patch: Partial<Omit<CalendarEvent<TData>, "id">>, scope?: RecurrenceScope) => void;
  remove: (scope?: RecurrenceScope) => void;
}

export interface EventRenderContext<TData = EventData> {
  event: CalendarEvent<TData>;
  view: CalendarView;
  isDragging: boolean;
  /** Formatted time range ("9:00 – 10:30"), empty for all-day events. */
  timeLabel: string;
  actions: EventActions<TData>;
  classNames: ClassNames;
}

export interface DayHeaderRenderContext {
  date: Date;
  view: CalendarView;
  isToday: boolean;
  classNames: ClassNames;
}

export interface ToolbarRenderContext {
  date: Date;
  view: ViewId;
  views: ViewId[];
  /** Button text of a view: the built-in label or the custom view's `label`. */
  viewLabel: (view: ViewId) => string;
  title: string;
  labels: Labels;
  classNames: ClassNames;
  setView: (view: ViewId) => void;
  setDate: (date: Date) => void;
  prev: () => void;
  next: () => void;
  today: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  print: () => void;
}

export interface EventFormRenderContext {
  /**
   * The event being edited, or `null` when creating. For recurring events it is the clicked
   * occurrence: `event.seriesId` is set and `event.recurrence` holds the rule.
   */
  event: CalendarEvent | null;
  /** Draft values (the slot for new events). */
  initial: Pick<CalendarEvent, "start" | "end" | "allDay" | "resourceId">;
  /**
   * Saves the event. Include `recurrence` to make it recurring (`undefined` removes the rule).
   * When editing an occurrence, `scope` picks what is changed (default `"all"`).
   */
  submit: (
    values: Partial<Omit<CalendarEvent, "id">> & { title: string },
    options?: { scope?: RecurrenceScope },
  ) => void;
  cancel: () => void;
  /** The `calendars` / `resources` props, to offer them in a custom form. */
  calendars?: CalendarSource[];
  resources?: Resource[];
  /** When editing an occurrence, `scope` picks what is removed (default `"all"`). */
  remove?: (scope?: RecurrenceScope) => void;
  labels: Labels;
  classNames: ClassNames;
}

export interface EventPopoverRenderContext<TData = EventData> {
  /** The clicked event (an occurrence for recurring events). */
  event: CalendarEvent<TData>;
  timeLabel: string;
  /** Resolved color (event, calendar or resource). */
  color: string;
  /** Viewport rectangle of the clicked event. */
  anchor: DOMRect;
  close: () => void;
  /** Closes the popover and opens the edit form (needs `permissions.edit`). */
  edit?: () => void;
  /** Removes the event (a single occurrence for recurring events). Needs `permissions.remove`. */
  remove?: () => void;
  labels: Labels;
  classNames: ClassNames;
}

/** What the range `[start, end)` means for `selectAllow` / `eventAllow`. */
export type DropRange = Pick<SlotSelectEvent, "start" | "end" | "allDay">;

/** Grouped alias of the time grid props (`dayStartHour`, `hourHeight`…). Flat props win when both are set. */
export interface TimeGridOptions {
  startHour?: number;
  endHour?: number;
  hourHeight?: number;
  slotMinutes?: number;
  scrollToHour?: number;
  /** Max height (px) of the scrollable grid. */
  height?: number;
}

/** Grouped alias of `allow*` / `disable*`, positive and consistent. Flat props win when both are set. */
export interface CalendarPermissions {
  add?: boolean;
  edit?: boolean;
  remove?: boolean;
  drag?: boolean;
  resize?: boolean;
}

/**
 * Pass your own type for `event.data` with `<Calendar<MyData> />`
 * (or let TypeScript infer it from `events`).
 */
export interface CalendarProps<TData = EventData> {
  /** Shortcut for `permissions={{ add: true, edit: true, remove: true }}`. */
  editable?: boolean;
  /** What users can do with events. Drag and resize are on by default. */
  permissions?: CalendarPermissions;
  /** Time grid settings (week, day and days views) in one object. */
  timeGrid?: TimeGridOptions;

  /** Controlled mode. */
  events?: CalendarEvent<TData>[];
  /** Uncontrolled mode: initial events. */
  defaultEvents?: CalendarEvent<TData>[];
  onChange?: (events: CalendarEvent<TData>[]) => void;
  /** Where to persist events (server, IndexedDB…). May be async. Uncontrolled mode only. */
  storage?: StorageAdapter;
  /** Error loading or saving with `storage`. Defaults to `console.error`. */
  onStorageError?: (error: unknown) => void;

  /** Controlled / uncontrolled current view. */
  view?: ViewId;
  defaultView?: ViewId;
  onViewChange?: (view: ViewId) => void;
  /** Controlled / uncontrolled reference date. */
  date?: Date;
  defaultDate?: Date;
  onDateChange?: (date: Date) => void;
  /** Fires when the visible range changes (view, date or navigation). `end` is exclusive. Handy to fetch events per range. */
  onRangeChange?: (range: { start: Date; end: Date; view: ViewId }) => void;
  /** Views offered in the toolbar. Defaults to month, week, day and agenda (plus timeline when `resources` is set). */
  views?: ViewId[];
  /** Your own views, keyed by id. Add the ids to `views` to show them in the toolbar. */
  customViews?: Record<string, CustomView>;

  /** Calendars (layers) events can belong to via `event.calendarId`. Shows a toggle list; color and form select come with it. */
  calendars?: CalendarSource[];
  onCalendarVisibilityChange?: (id: string, visible: boolean) => void;

  /** Rows of the `timeline` view (add `"timeline"` to `views`). Events are matched by `event.resourceId`. */
  resources?: Resource[];
  /** Pixels per hour in the timeline view. Default 80. */
  timelineHourWidth?: number;

  /** Undo / redo with Ctrl/Cmd+Z and Ctrl+Shift+Z (or Ctrl+Y) plus toolbar buttons. `true` keeps 100 steps; a number sets the limit. */
  undoRedo?: boolean | number;
  /** Shows a print button in the toolbar. Print prints only the calendar. */
  printable?: boolean;
  /** Imperative handle: undo, redo, print, prev, next, today. */
  apiRef?: Ref<CalendarApi>;

  /** Switches to this view on narrow screens (and back when they widen). Only when `view` is uncontrolled. */
  mobileView?: ViewId;
  /** Max viewport width (px) considered mobile. Default 640. */
  mobileBreakpoint?: number;
  /** Swipe left / right on touch screens to go to the next / previous period. Default true. */
  swipeNavigation?: boolean;

  onEventClick?: (event: CalendarEvent<TData>) => void;
  /**
   * Return `false` to cancel the move. A returned promise applies the move right away
   * and reverts it if the promise resolves to `false` or rejects.
   */
  onEventMove?: (e: EventMoveEvent<TData>) => void | boolean | Promise<void | boolean>;
  /** Same as `onEventMove`: return `false` (or a promise of `false`) to cancel. */
  onEventResize?: (e: EventResizeEvent<TData>) => void | boolean | Promise<void | boolean>;
  onEventAdd?: (event: CalendarEvent<TData>) => void;
  onEventEdit?: (event: CalendarEvent<TData>) => void;
  onEventRemove?: (event: CalendarEvent<TData>) => void;
  /** A day cell or time slot was clicked. */
  onSlotSelect?: (e: SlotSelectEvent) => void;

  renderEvent?: (ctx: EventRenderContext<TData>) => ReactNode;
  renderDayHeader?: (ctx: DayHeaderRenderContext) => ReactNode;
  renderToolbar?: (ctx: ToolbarRenderContext) => ReactNode;
  renderEmpty?: () => ReactNode;
  /** Content of the popover opened by clicking an event (see `popover`). Positioning and dismissal are handled for you. */
  renderEventPopover?: (ctx: EventPopoverRenderContext<TData>) => ReactNode;
  renderEventForm?: (ctx: EventFormRenderContext) => ReactNode;

  className?: string;
  classNames?: ClassNames;
  /** UI texts (i18n). English by default. */
  labels?: Partial<Labels>;
  /** BCP 47 locale for dates (`Intl`). Defaults to the browser locale. */
  locale?: string;
  /** 0 = Sunday (default), 1 = Monday… */
  weekStartsOn?: WeekDay;

  /** First / last visible hour of the day in week & day views. Defaults 0 / 24. */
  dayStartHour?: number;
  dayEndHour?: number;
  /** Pixels per hour in week & day views. Default 48. */
  hourHeight?: number;
  /** Snap size (minutes) for drag, resize and slot clicks. Default 30. */
  slotMinutes?: number;
  /** Hour scrolled into view initially in week & day views. Default 8. */
  scrollToHour?: number;
  /** Max height (px) of the scrollable time grid. Default 640. */
  timeGridHeight?: number;
  /** Max events listed per day cell in month view before "+N more". Default 3. */
  maxEventsPerDay?: number;
  /** Days listed in the agenda view. Default 30. */
  agendaDays?: number;
  /** Use 12-hour clock. Defaults to the locale preference. */
  hour12?: boolean;
  /** Shows the toolbar. Default true. */
  toolbar?: boolean;
  /** Shows the calendar toggle list (when `calendars` is set). Default true. */
  calendarList?: boolean;
  /** View, event and dialog animations (respects `prefers-reduced-motion`). Default true. */
  animated?: boolean;

  /** What dragging or resizing a recurring occurrence changes. Default `"this"` (it becomes a standalone event). */
  recurringDragScope?: RecurrenceScope;

  /** Days of the week hidden from month, week and year views. */
  hiddenDays?: WeekDay[];
  /** `false` hides Saturday and Sunday (shortcut for `hiddenDays={[0, 6]}`). Default true. */
  weekends?: boolean;
  /** Show ISO week numbers (month and week views). */
  weekNumbers?: boolean;
  /** Days shown by the `"days"` view. Default 3. */
  dayCount?: number;

  /**
   * Working hours. Closed time is shaded (`classNames.nonBusinessHours`).
   * `true` = Mon–Fri 9:00–17:00, or pass one or several `{ daysOfWeek, startTime, endTime }`.
   */
  businessHours?: boolean | BusinessHours | BusinessHours[];
  /** With `businessHours`: new, moved and resized events must stay inside working hours. */
  constrainToBusinessHours?: boolean;
  /** Return false to forbid creating an event over this range (also removes the drag preview). */
  selectAllow?: (range: DropRange) => boolean;
  /** Return false to forbid moving or resizing `event` to `next`. */
  eventAllow?: (next: DropRange, event: CalendarEvent<TData>) => boolean;

  /** Clicking an event opens a popover with details and Edit / Delete instead of going straight to the form. */
  popover?: boolean;
  /** What "+N more" does: list the day's events in a popover (default) or jump to the day view. */
  moreLinkAction?: "popover" | "day";

  /** Clicking the toolbar title opens a picker to jump to any year, month, week or date. Default true. */
  datePicker?: boolean;

  /** Events can be moved. Default true (same as `permissions.drag`; this one wins). */
  draggable?: boolean;
  /** Events can be resized. Default true (same as `permissions.resize`; this one wins). */
  resizable?: boolean;
}

/** `CalendarProps` after grouped props are resolved. Internal. */
export interface ResolvedCalendarProps extends CalendarProps {
  allowAdd?: boolean;
  allowEdit?: boolean;
  allowRemove?: boolean;
}

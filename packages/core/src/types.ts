/** Default type of `CalendarEvent.data`. */
export type EventData = Record<string, unknown>;

export interface CalendarEvent<TData = EventData> {
  id: string;
  title: string;
  start: Date;
  /** Exclusive end. For all-day events, the day after the last day is also valid. */
  end: Date;
  allDay?: boolean;
  description?: string;
  /** Any CSS color. Used by the default event renderer. */
  color?: string;
  /** Arbitrary data for custom renders. */
  data?: TData;
  /** Makes this a recurring series. The series is stored once and expanded into occurrences for display. */
  recurrence?: RecurrenceRule;
  /** Set on occurrences of a series: the id of the stored event. Occurrence ids are `${seriesId}::${start ms}`. */
  seriesId?: string;
  /** Which calendar (layer) the event belongs to. See `CalendarProps.calendars`. */
  calendarId?: string;
  /** Row of the `timeline` view the event belongs to. See `CalendarProps.resources`. */
  resourceId?: string;
}

/** A `Date`, an ISO string or a timestamp in milliseconds. */
export type DateInput = Date | string | number;

/**
 * Input to create an event: `id` is generated, `end` defaults to one hour after `start`
 * and dates may be `Date`s, ISO strings or timestamps.
 */
export type NewEvent<TData = EventData> = Omit<Partial<CalendarEvent<TData>>, "start" | "end"> & {
  title: string;
  start: DateInput;
  end?: DateInput;
};

/** A layer of events (personal, work…) that can be shown or hidden. */
export interface CalendarSource {
  id: string;
  label: string;
  /** Default color of its events (an event's own `color` wins). */
  color: string;
  /** Initial visibility. Default true. */
  visible?: boolean;
}

/** A row of the `timeline` view: a room, person, machine… */
export interface Resource {
  id: string;
  title: string;
  /** Default color of its events. */
  color?: string;
  /** Secondary text under the title. */
  subtitle?: string;
}

export type RecurrenceFrequency = "daily" | "weekly" | "monthly" | "yearly";

/** Which occurrences an edit or removal applies to. */
export type RecurrenceScope = "this" | "following" | "all";

export interface RecurrenceRule {
  freq: RecurrenceFrequency;
  /** Every N days/weeks/months/years. Default 1. */
  interval?: number;
  /** Weekly only: days of the week (0 = Sunday). Defaults to the weekday of `start`. */
  byWeekday?: WeekDay[];
  /** Last day (inclusive) an occurrence can start. */
  until?: Date;
  /** Total number of occurrences. */
  count?: number;
  /** Original start of occurrences that were removed or moved out of the series. */
  exceptions?: Date[];
}

export type CalendarView = "month" | "week" | "day" | "agenda" | "year" | "days" | "timeline";

/** 0 = Sunday … 6 = Saturday */
export type WeekDay = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type ClassSlot =
  | "calendar"
  | "toolbar"
  | "toolbarTitle"
  | "toolbarGroup"
  | "button"
  | "buttonActive"
  | "input"
  | "monthGrid"
  | "weekdayHeader"
  | "dayCell"
  | "dayNumber"
  | "dayHeader"
  | "timeGrid"
  | "timeLabel"
  | "timeSlot"
  | "allDayRow"
  | "nowIndicator"
  | "nonBusinessHours"
  | "weekNumber"
  | "popover"
  | "yearGrid"
  | "yearDay"
  | "event"
  | "eventTitle"
  | "eventTime"
  | "moreLink"
  | "agenda"
  | "agendaDay"
  | "agendaEmpty"
  | "form"
  | "calendarList"
  | "resourceCell"
  | "timeline"
  | "overlay";

export type ClassNames = Partial<Record<ClassSlot, string>>;

/** Recurring weekly working hours. */
export interface BusinessHours {
  /** 0 = Sunday. Defaults to Monday to Friday. */
  daysOfWeek?: WeekDay[];
  /** "HH:mm". Default "09:00". */
  startTime?: string;
  /** "HH:mm" (or "24:00"). Default "17:00". */
  endTime?: string;
}

export interface DateRange {
  start: Date;
  /** Exclusive */
  end: Date;
}

export interface EventMoveEvent<TData = EventData> {
  event: CalendarEvent<TData>;
  /** The event after moving. */
  next: CalendarEvent<TData>;
}

export interface EventResizeEvent<TData = EventData> {
  event: CalendarEvent<TData>;
  next: CalendarEvent<TData>;
}

export interface SlotSelectEvent {
  start: Date;
  end: Date;
  allDay: boolean;
  /** `timeline` view: the resource row where the slot was selected. */
  resourceId?: string;
}

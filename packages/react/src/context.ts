import { createContext, type PointerEvent as ReactPointerEvent, useContext } from "react";
import type { Interaction, Preview } from "./interactions";
import type {
  BusinessHours,
  CalendarEvent,
  CalendarProps,
  CalendarSource,
  ClassNames,
  CustomView,
  Labels,
  RecurrenceScope,
  Resource,
  SlotSelectEvent,
  ViewId,
  WeekDay,
} from "./types";

export interface CalendarContextValue {
  labels: Labels;
  locale?: string;
  hour12?: boolean;
  classNames: ClassNames;
  weekStartsOn: WeekDay;
  events: CalendarEvent[];
  date: Date;
  view: ViewId;
  views: ViewId[];
  customViews: Record<string, CustomView>;
  setView: (view: ViewId) => void;
  setDate: (date: Date) => void;
  /** Title of the visible period ("March 2025"). */
  title: string;
  prev: () => void;
  next: () => void;
  today: () => void;
  allowAdd: boolean;
  allowEdit: boolean;
  allowRemove: boolean;
  disableDrag: boolean;
  disableResize: boolean;
  props: Pick<
    CalendarProps,
    | "renderEvent"
    | "renderToolbar"
    | "renderDayHeader"
    | "renderEmpty"
    | "dayStartHour"
    | "dayEndHour"
    | "hourHeight"
    | "slotMinutes"
    | "scrollToHour"
    | "timeGridHeight"
    | "maxEventsPerDay"
    | "agendaDays"
    | "moreLinkAction"
    | "datePicker"
    | "timelineHourWidth"
  >;
  resources: Resource[];
  calendars: CalendarSource[];
  /** Ids of hidden calendars. */
  hiddenCalendars: string[];
  toggleCalendar: (id: string, visible: boolean) => void;
  /** Color of an event: its own, else its calendar's, else its resource's. */
  colorOf: (event: CalendarEvent) => string;
  undoRedo: boolean;
  canUndo: boolean;
  canRedo: boolean;
  undo: () => void;
  redo: () => void;
  printable: boolean;
  print: () => void;
  /** Id of the event being moved (while the drag is active). */
  draggingId: string | null;
  /** The event being moved, to draw its drop preview. */
  dragEvent: CalendarEvent | null;
  /** Where the active move / select would land (resize is shown live on the event itself). */
  preview: Preview | null;
  interacting: boolean;
  begin: (init: Interaction, e: ReactPointerEvent) => void;
  /** True right after a drag, so the trailing click can be ignored. */
  consumeClick: () => boolean;
  clickEvent: (event: CalendarEvent, anchor?: HTMLElement) => void;
  /** Opens the "+N more" popover of a day. */
  showMore: (day: Date, anchor: HTMLElement) => void;
  /** Keyboard move (`resize` = false) or resize of an event by one step. */
  nudgeEvent: (
    event: CalendarEvent,
    key: "ArrowLeft" | "ArrowRight" | "ArrowUp" | "ArrowDown",
    resize: boolean,
  ) => void;
  /** Days hidden from the grids. */
  hiddenDays: WeekDay[];
  businessHours: BusinessHours[];
  weekNumbers: boolean;
  dayCount: number;
  /** Moves the reference date to `date` and focuses its day cell once rendered. */
  focusDay: (date: Date) => void;
  selectSlot: (slot: SlotSelectEvent) => void;
  updateEvent: (event: CalendarEvent, patch: Partial<Omit<CalendarEvent, "id">>, scope?: RecurrenceScope) => void;
  removeEvent: (event: CalendarEvent, scope?: RecurrenceScope) => void;
}

export const CalendarContext = createContext<CalendarContextValue | null>(null);

export function useCalendar() {
  const ctx = useContext(CalendarContext);

  if (!ctx) throw new Error("Calendar components must be rendered inside <Calendar>");

  return ctx;
}

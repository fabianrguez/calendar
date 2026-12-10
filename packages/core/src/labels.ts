import type { CalendarView, RecurrenceFrequency } from "./types";

export interface Labels {
  today: string;
  previous: string;
  next: string;
  views: Record<CalendarView, string>;
  allDay: string;
  undo: string;
  redo: string;
  print: string;
  calendars: string;
  calendar: string;
  resource: string;
  unassigned: string;
  /** Screen reader announcement after navigating. */
  periodChanged: (title: string) => string;
  weekNumber: (week: number) => string;
  close: string;
  goTo: string;
  goToYear: string;
  goToWeek: string;
  goToDate: string;
  /** Screen reader announcement after moving or resizing an event with the keyboard. */
  eventMoved: (title: string, when: string) => string;
  noEvents: string;
  addEvent: string;
  newEvent: string;
  editEvent: string;
  title: string;
  titlePlaceholder: string;
  start: string;
  end: string;
  description: string;
  repeat: string;
  repeatNone: string;
  repeatFrequencies: Record<RecurrenceFrequency, string>;
  /** Unit after "Every N": plural noun per frequency, e.g. "days". */
  repeatUnits: Record<RecurrenceFrequency, string>;
  repeatEvery: string;
  repeatOn: string;
  repeatUntil: string;
  weekdaysShort: string[];
  editRecurring: string;
  scopeThis: string;
  scopeFollowing: string;
  scopeAll: string;
  save: string;
  cancel: string;
  remove: string;
  more: (count: number) => string;
  eventLabel: (title: string) => string;
}

export const defaultLabels: Labels = {
  today: "Today",
  previous: "Previous",
  next: "Next",
  views: {
    month: "Month",
    week: "Week",
    day: "Day",
    agenda: "Agenda",
    year: "Year",
    days: "Days",
    timeline: "Timeline",
  },
  allDay: "All day",
  undo: "Undo",
  redo: "Redo",
  print: "Print",
  calendars: "Calendars",
  calendar: "Calendar",
  resource: "Resource",
  unassigned: "Unassigned",
  periodChanged: (title) => `Showing ${title}`,
  weekNumber: (w) => `W${w}`,
  close: "Close",
  goTo: "Go to date",
  goToYear: "Year",
  goToWeek: "Week",
  goToDate: "Date",
  eventMoved: (title, when) => `${title}: ${when}`,
  noEvents: "No events",
  addEvent: "+ Add event",
  newEvent: "New event",
  editEvent: "Edit event",
  title: "Title",
  titlePlaceholder: "Event title",
  start: "Start",
  end: "End",
  description: "Description",
  repeat: "Repeat",
  repeatNone: "Does not repeat",
  repeatFrequencies: { daily: "Daily", weekly: "Weekly", monthly: "Monthly", yearly: "Yearly" },
  repeatUnits: { daily: "days", weekly: "weeks", monthly: "months", yearly: "years" },
  repeatEvery: "Every",
  repeatOn: "On",
  repeatUntil: "Until",
  weekdaysShort: ["S", "M", "T", "W", "T", "F", "S"],
  editRecurring: "Recurring event",
  scopeThis: "This event",
  scopeFollowing: "This and following events",
  scopeAll: "All events",
  save: "Save",
  cancel: "Cancel",
  remove: "Delete",
  more: (n) => `+${n} more`,
  eventLabel: (t) => `Event ${t}`,
};

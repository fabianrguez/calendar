import { useCalendar } from "./context";
import { cn } from "./utils";

/** Checkbox list that shows or hides each calendar (layer). */
export function CalendarList() {
  const c = useCalendar();

  return (
    <fieldset
      className={cn(
        "m-0 flex flex-wrap items-center gap-x-4 gap-y-1 border-0 border-b border-slate-200 px-3 py-1.5 print:hidden",
        c.classNames.calendarList,
      )}
    >
      <legend className="sr-only">{c.labels.calendars}</legend>
      {c.calendars.map((cal) => {
        const visible = !c.hiddenCalendars.includes(cal.id);

        return (
          <label key={cal.id} className="flex cursor-pointer items-center gap-1.5 text-xs text-slate-700">
            <input
              type="checkbox"
              checked={visible}
              onChange={(e) => c.toggleCalendar(cal.id, e.target.checked)}
              className="size-3.5"
              style={{ accentColor: cal.color }}
            />
            <span aria-hidden className="size-2.5 rounded-sm" style={{ background: cal.color }} />
            {cal.label}
          </label>
        );
      })}
    </fieldset>
  );
}

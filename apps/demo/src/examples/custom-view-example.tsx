import { addDays, Calendar, type CalendarEvent, type CustomView, startOfWeek } from "@fabianrguez/calendar-react";
import { useState } from "react";
import { initialEvents, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const copy = {
  es: { board: "Tablero", empty: "Sin eventos", add: "Añadir" },
  en: { board: "Board", empty: "No events", add: "Add" },
};

/** A work-week board: one column per day. Navigation moves a week at a time. */
const board = (t: (typeof copy)["en"]): CustomView => ({
  label: t.board,
  range: (date, { weekStartsOn }) => {
    const start = startOfWeek(date, weekStartsOn);

    return { start, end: addDays(start, 7) };
  },
  navigate: (date, direction) => addDays(date, 7 * direction),
  render: ({ events, range, locale, colorOf, clickEvent, selectSlot }) => {
    const days = Array.from({ length: 7 }, (_, i) => addDays(range.start, i)).filter(
      (d) => d.getDay() !== 0 && d.getDay() !== 6,
    );

    return (
      <div className="grid grid-cols-5 gap-2 p-3">
        {days.map((day) => {
          const next = addDays(day, 1);
          const list = events.filter((e) => e.start < next && e.end > day);

          return (
            <section key={day.toISOString()} className="flex min-h-48 flex-col gap-2 rounded-lg bg-slate-50 p-2">
              <h3 className="text-sm font-semibold capitalize">
                {day.toLocaleDateString(locale, { weekday: "short", day: "numeric" })}
              </h3>
              {list.map((e) => (
                <button
                  key={e.id}
                  type="button"
                  onClick={(ev) => clickEvent(e, ev.currentTarget)}
                  style={{ borderColor: colorOf(e) }}
                  className="rounded-md border-l-4 bg-white p-2 text-left text-xs shadow-sm hover:shadow"
                >
                  {e.title}
                </button>
              ))}
              {list.length === 0 && <span className="text-xs text-slate-400">{t.empty}</span>}
              <button
                type="button"
                onClick={() => selectSlot({ start: day, end: next, allDay: true })}
                className="mt-auto rounded-md border border-dashed px-2 py-1 text-xs text-slate-500 hover:bg-white"
              >
                + {t.add}
              </button>
            </section>
          );
        })}
      </div>
    );
  },
});

export function CustomViewExample() {
  const lang = useLang();
  const t = copy[lang];
  const [events, setEvents] = useState<CalendarEvent[]>(() => initialEvents(lang));

  return (
    <Calendar
      labels={labelsFor(lang)}
      locale={localeFor(lang)}
      weekStartsOn={1}
      events={events}
      onChange={setEvents}
      customViews={{ board: board(t) }}
      views={["month", "week", "board"]}
      defaultView="board"
      editable
    />
  );
}

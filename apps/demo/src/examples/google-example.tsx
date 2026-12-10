import {
  addMonths,
  Calendar,
  type CalendarEvent,
  getMonthGrid,
  isSameDay,
  isSameMonth,
  type ToolbarRenderContext,
  type ViewId,
} from "@fabianrguez/calendar-react";
import { useState } from "react";
import { at, groupedEvents, groupList, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const copy = {
  es: {
    prevMonth: "Mes anterior",
    nextMonth: "Mes siguiente",
    weekdays: ["L", "M", "X", "J", "V", "S", "D"],
    view: "Vista",
    untitled: "(Sin título)",
    create: "Crear",
    myCalendars: "Mis calendarios",
  },
  en: {
    prevMonth: "Previous month",
    nextMonth: "Next month",
    weekdays: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
    view: "View",
    untitled: "(No title)",
    create: "Create",
    myCalendars: "My calendars",
  },
};

const BLUE = "#1a73e8";

function MiniMonth({ date, setDate }: { date: Date; setDate: (d: Date) => void }) {
  const lang = useLang();
  const t = copy[lang];
  const grid = getMonthGrid(date, 1);

  return (
    <div className="text-xs">
      <div className="mb-1 flex items-center justify-between px-1">
        <span className="text-sm font-medium text-zinc-700 first-letter:uppercase">
          {date.toLocaleDateString(localeFor(lang), { month: "long", year: "numeric" })}
        </span>
        <span className="flex">
          <button
            type="button"
            aria-label={t.prevMonth}
            className="size-6 rounded-full hover:bg-zinc-100"
            onClick={() => setDate(addMonths(date, -1))}
          >
            ‹
          </button>
          <button
            type="button"
            aria-label={t.nextMonth}
            className="size-6 rounded-full hover:bg-zinc-100"
            onClick={() => setDate(addMonths(date, 1))}
          >
            ›
          </button>
        </span>
      </div>
      <div className="grid grid-cols-7 text-center">
        {t.weekdays.map((d) => (
          <span key={d} className="py-1 text-zinc-500">
            {d}
          </span>
        ))}
        {grid.flat().map((d) => {
          const today = isSameDay(d, new Date());
          const selected = isSameDay(d, date);

          return (
            <button
              type="button"
              key={d.getTime()}
              onClick={() => setDate(d)}
              className={`mx-auto size-7 rounded-full ${today ? "bg-[#1a73e8] text-white" : selected ? "bg-blue-100 text-[#1a73e8]" : isSameMonth(d, date) ? "text-zinc-700 hover:bg-zinc-100" : "text-zinc-400 hover:bg-zinc-100"}`}
            >
              {d.getDate()}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Toolbar({ views, view, viewLabel, title, labels, setView, prev, next, today }: ToolbarRenderContext) {
  const t = copy[useLang()];

  return (
    <div className="flex items-center gap-2 px-4 py-2">
      <button
        type="button"
        onClick={today}
        className="rounded-md border border-zinc-300 px-4 py-1.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
      >
        {labels.today}
      </button>
      <button
        type="button"
        aria-label={labels.previous}
        onClick={prev}
        className="size-9 rounded-full text-lg text-zinc-600 hover:bg-zinc-100"
      >
        ‹
      </button>
      <button
        type="button"
        aria-label={labels.next}
        onClick={next}
        className="size-9 rounded-full text-lg text-zinc-600 hover:bg-zinc-100"
      >
        ›
      </button>
      <h2 className="ml-2 text-[22px] text-zinc-800 first-letter:uppercase">{title}</h2>
      <select
        aria-label={t.view}
        value={view}
        onChange={(e) => setView(e.target.value)}
        className="ml-auto rounded-md border border-zinc-300 bg-white px-3 py-1.5 text-sm font-medium text-zinc-700"
      >
        {views.map((v) => (
          <option key={v} value={v}>
            {viewLabel(v)}
          </option>
        ))}
      </select>
    </div>
  );
}

/** Look inspired by Google Calendar, with a controlled calendar: sidebar with a mini month and calendar filters. */
export function GoogleExample() {
  const lang = useLang();
  const t = copy[lang];
  const groups = groupList(lang);
  const [all, setAll] = useState<CalendarEvent[]>(() => groupedEvents(lang));
  const [enabled, setEnabled] = useState(() => new Set(groups.map((g) => g.id)));
  const [date, setDate] = useState(() => new Date());
  const [view, setView] = useState<ViewId>("week");
  const isVisible = (e: CalendarEvent) => enabled.has(String(e.data?.calendar ?? "work"));

  const create = () => {
    const start = at(0, new Date().getHours() + 1);

    setAll([
      ...all,
      {
        id: crypto.randomUUID(),
        title: t.untitled,
        start,
        end: new Date(start.getTime() + 3_600_000),
        color: BLUE,
        data: { calendar: "work" },
      },
    ]);
  };

  return (
    <div className="flex gap-4 rounded-xl border border-zinc-200 bg-white p-4 font-[Roboto,'Google_Sans',Arial,sans-serif]">
      <aside className="hidden w-56 shrink-0 flex-col gap-6 lg:flex">
        <button
          type="button"
          onClick={create}
          className="flex w-fit items-center gap-2 rounded-2xl bg-blue-100 py-3 pr-6 pl-4 text-sm font-medium text-blue-900 shadow hover:shadow-md"
        >
          <span className="text-2xl leading-none">+</span> {t.create}
        </button>
        <MiniMonth date={date} setDate={setDate} />
        <div className="flex flex-col gap-1">
          <p className="mb-1 text-sm font-medium text-zinc-700">{t.myCalendars}</p>
          {groups.map((g) => (
            <label key={g.id} className="flex items-center gap-3 text-sm text-zinc-700">
              <input
                type="checkbox"
                checked={enabled.has(g.id)}
                style={{ accentColor: g.color }}
                className="size-4"
                onChange={() =>
                  setEnabled((s) => {
                    const n = new Set(s);

                    n.has(g.id) ? n.delete(g.id) : n.add(g.id);

                    return n;
                  })
                }
              />
              {g.name}
            </label>
          ))}
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <Calendar
          labels={labelsFor(lang)}
          locale={localeFor(lang)}
          weekStartsOn={1}
          hour12={false}
          editable
          events={all.filter(isVisible)}
          onChange={(next) => setAll([...all.filter((e) => !isVisible(e)), ...next])}
          date={date}
          onDateChange={setDate}
          view={view}
          onViewChange={setView}
          renderToolbar={(ctx) => <Toolbar {...ctx} />}
          renderDayHeader={({ date: d, isToday, view: v }) => (
            <div className="flex flex-col items-center py-1">
              <span className={`text-[11px] font-medium uppercase ${isToday ? "text-[#1a73e8]" : "text-zinc-500"}`}>
                {d.toLocaleDateString(localeFor(lang), { weekday: "short" })}
              </span>
              {v !== "month" && (
                <span
                  className={`grid size-11 place-items-center rounded-full text-[26px] ${isToday ? "bg-[#1a73e8] text-white" : "text-zinc-800"}`}
                >
                  {d.getDate()}
                </span>
              )}
            </div>
          )}
          classNames={{
            calendar: "!rounded-lg !border-zinc-200",
            weekdayHeader: "!border-zinc-200 !text-[11px] !text-zinc-500",
            dayCell: "!border-zinc-200",
            dayNumber: "!self-center !text-[12px] data-[today]:!bg-[#1a73e8] data-[today]:!text-white",
            timeLabel: "!text-[10px] !text-zinc-500",
            timeSlot: "!border-zinc-200",
            nowIndicator: "!bg-[#ea4335]",
            event: "!rounded-[4px] !border-0 !bg-[var(--event-color)] !text-white",
            eventTime: "!text-white/85",
            moreLink: "!font-medium !text-zinc-600",
            button: "!rounded-md",
          }}
        />
      </div>
    </div>
  );
}

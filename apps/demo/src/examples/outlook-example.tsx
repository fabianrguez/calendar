import { Calendar } from "@fabianrguez/calendar-react";
import { useState } from "react";
import { groupedEvents, groupList, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const copy = {
  es: { myCalendars: "Mis calendarios" },
  en: { myCalendars: "My calendars" },
};

/** Outlook look: work week, business hours, category sidebar with filters and a blue ribbon. */
export function OutlookExample() {
  const lang = useLang();
  const t = copy[lang];
  const groups = groupList(lang);
  const [events, setEvents] = useState(() => groupedEvents(lang));
  const [hidden, setHidden] = useState<string[]>([]);
  const shown = events.filter((e) => !hidden.includes(String(e.data?.calendar)));

  return (
    <div className="flex overflow-hidden rounded-md border border-slate-300 bg-white">
      <aside className="w-48 shrink-0 border-r border-slate-200 bg-slate-50 p-3 text-sm">
        <div className="mb-2 font-semibold text-[#0f6cbd]">{t.myCalendars}</div>
        {groups.map((g) => (
          <label key={g.id} className="flex items-center gap-2 py-1">
            <input
              type="checkbox"
              checked={!hidden.includes(g.id)}
              style={{ accentColor: g.color }}
              onChange={() => setHidden((h) => (h.includes(g.id) ? h.filter((x) => x !== g.id) : [...h, g.id]))}
            />
            {g.name}
          </label>
        ))}
      </aside>
      <div className="min-w-0 flex-1">
        <Calendar
          labels={labelsFor(lang)}
          locale={localeFor(lang)}
          weekStartsOn={1}
          hour12={false}
          defaultView="week"
          weekends={false}
          events={shown}
          onChange={(next) =>
            setEvents((all) => [...all.filter((e) => hidden.includes(String(e.data?.calendar))), ...next])
          }
          businessHours={{ daysOfWeek: [1, 2, 3, 4, 5], startTime: "09:00", endTime: "18:00" }}
          dayStartHour={7}
          dayEndHour={21}
          views={["day", "week", "month"]}
          popover
          editable
          classNames={{
            calendar: "!rounded-none !border-0",
            toolbar:
              "bg-[#0f6cbd] text-white [&_button]:!border-white/30 [&_button]:!bg-transparent [&_button]:!text-white",
            toolbarTitle: "!text-white",
            buttonActive: "!bg-white/25",
            nonBusinessHours: "!bg-slate-100",
            event: "!rounded-sm",
          }}
        />
      </div>
    </div>
  );
}

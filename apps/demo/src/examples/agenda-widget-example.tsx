import { Calendar } from "@fabianrguez/calendar-react";
import { groupedEvents, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const copy = {
  es: { title: "Próximos 7 días", empty: "Nada programado 🎉", allDay: "Todo el día" },
  en: { title: "Next 7 days", empty: "Nothing scheduled 🎉", allDay: "All day" },
};

/** A compact "upcoming" widget: agenda view only, no toolbar, custom event rows. */
export function AgendaWidgetExample() {
  const lang = useLang();
  const t = copy[lang];

  return (
    <div className="max-w-xl rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="mb-2 text-sm font-semibold text-slate-700">{t.title}</h3>
      <Calendar
        labels={labelsFor(lang)}
        locale={localeFor(lang)}
        weekStartsOn={1}
        views={["agenda"]}
        toolbar={false}
        agendaDays={7}
        hour12={false}
        defaultEvents={groupedEvents(lang)}
        draggable={false}
        classNames={{ calendar: "!border-0 !rounded-none" }}
        renderEmpty={() => <span className="text-sm text-slate-400">{t.empty}</span>}
        renderEvent={({ event, timeLabel }) => (
          <div className="flex items-center gap-2">
            <span className="size-2 shrink-0 rounded-full" style={{ background: event.color }} />
            <span className="truncate text-sm text-slate-800">{event.title}</span>
            <span className="ml-auto shrink-0 text-xs text-slate-400">{timeLabel || t.allDay}</span>
          </div>
        )}
      />
    </div>
  );
}

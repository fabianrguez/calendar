import { Calendar } from "@fabianrguez/calendar-react";
import { useState } from "react";
import { initialEvents, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const copy = {
  es: { high: "alta", empty: "Nada programado 🎉" },
  en: { high: "high", empty: "Nothing scheduled 🎉" },
};

export function CustomExample() {
  const lang = useLang();
  const t = copy[lang];
  const [events] = useState(() => initialEvents(lang));

  return (
    <Calendar
      labels={labelsFor(lang)}
      locale={localeFor(lang)}
      weekStartsOn={1}
      defaultEvents={events}
      defaultView="week"
      permissions={{ add: true }}
      views={["week", "day", "agenda"]}
      dayStartHour={7}
      dayEndHour={20}
      hour12={false}
      classNames={{
        calendar: "border-indigo-200",
        toolbar: "bg-indigo-50",
        toolbarTitle: "text-indigo-700",
        buttonActive: "border-indigo-600 bg-indigo-600",
        nowIndicator: "bg-indigo-500",
      }}
      renderEvent={({ event, timeLabel, actions }) => (
        <div className="flex items-start justify-between gap-1">
          <div className="min-w-0">
            <div className="truncate font-semibold">{event.title}</div>
            <div className="truncate text-[11px] opacity-70">{timeLabel}</div>
          </div>
          {event.data?.priority === "high" && (
            <span className="rounded bg-red-100 px-1 text-[10px] text-red-700">{t.high}</span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              actions.remove("this");
            }}
            className="text-[11px] opacity-0 group-hover:opacity-60"
          >
            ✕
          </button>
        </div>
      )}
      renderEmpty={() => <span>{t.empty}</span>}
    />
  );
}

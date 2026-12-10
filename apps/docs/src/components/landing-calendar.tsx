import { initialEvents, labelsFor, localeFor } from "@demo/data";
import { Calendar } from "@fabianrguez/calendar-react";
import { useState } from "react";

/** The real calendar, in the visitor's language, as the landing page's main exhibit. */
export function LandingCalendar({ lang = "en" }: { lang?: "en" | "es" }) {
  const [events, setEvents] = useState(() => initialEvents(lang));
  const spanish = lang === "es";

  return (
    <div className="not-content overflow-x-auto rounded-[4px] border border-slate-900 bg-white p-3 text-slate-900 [color-scheme:light]">
      <Calendar
        events={events}
        onChange={setEvents}
        labels={labelsFor(lang)}
        locale={localeFor(lang)}
        weekStartsOn={spanish ? 1 : 0}
        editable
        undoRedo
      />
    </div>
  );
}

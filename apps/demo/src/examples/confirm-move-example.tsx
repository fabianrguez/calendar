import { Calendar, type CalendarEvent } from "@fabianrguez/calendar-react";
import { useState } from "react";
import { initialEvents, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const copy = {
  es: {
    ask: (title: string) => `¿Mover «${title}»?`,
    hint: "Arrastra un evento: se aplica al instante y se revierte si cancelas (o si falla el servidor).",
    weekend: "Los fines de semana están bloqueados",
  },
  en: {
    ask: (title: string) => `Move “${title}”?`,
    hint: "Drag an event: it applies instantly and reverts if you cancel (or the server fails).",
    weekend: "Weekends are blocked",
  },
};

/** `onEventMove` may return `false`, or a promise: the change is reverted if it resolves to `false` or rejects. */
export function ConfirmMoveExample() {
  const lang = useLang();
  const t = copy[lang];
  const [events, setEvents] = useState<CalendarEvent[]>(() => initialEvents(lang));

  return (
    <div className="space-y-3">
      <p className="text-sm text-zinc-500">{t.hint}</p>
      <Calendar
        labels={labelsFor(lang)}
        locale={localeFor(lang)}
        weekStartsOn={1}
        events={events}
        onChange={setEvents}
        defaultView="week"
        editable
        onEventMove={async ({ event, next }) => {
          const day = next.start.getDay();

          if (day === 0 || day === 6) {
            alert(t.weekend);
            return false;
          }

          return window.confirm(t.ask(event.title));
        }}
      />
    </div>
  );
}

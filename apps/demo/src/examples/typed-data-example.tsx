import { Calendar, type CalendarEvent } from "@fabianrguez/calendar-react";
import { useState } from "react";
import { at, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

interface Ticket {
  assignee: string;
  points: number;
}

/** Theme through CSS variables: no class overrides needed. */
const theme = {
  "--cal-accent": "#6366f1",
  "--cal-accent-hover": "#4f46e5",
  "--cal-radius": "0.25rem",
} as React.CSSProperties;

const copy = {
  es: { ticket: ["Migrar la API", "Revisar pagos", "Corregir login"], points: "pts" },
  en: { ticket: ["Migrate the API", "Review payments", "Fix login"], points: "pts" },
};

/** `Calendar<Ticket>` types `event.data` everywhere: render props, callbacks and the store. */
export function TypedDataExample() {
  const lang = useLang();
  const t = copy[lang];
  const [events, setEvents] = useState<CalendarEvent<Ticket>[]>(() => [
    {
      id: "t1",
      title: t.ticket[0],
      start: at(0, 9),
      end: at(0, 11),
      color: "#6366f1",
      data: { assignee: "Ana", points: 5 },
    },
    {
      id: "t2",
      title: t.ticket[1],
      start: at(1, 12),
      end: at(1, 13, 30),
      color: "#0ea5e9",
      data: { assignee: "Luis", points: 3 },
    },
    {
      id: "t3",
      title: t.ticket[2],
      start: at(2, 10),
      end: at(2, 11),
      color: "#f43f5e",
      data: { assignee: "Marta", points: 2 },
    },
  ]);

  return (
    <div style={theme}>
      <Calendar<Ticket>
        labels={labelsFor(lang)}
        locale={localeFor(lang)}
        weekStartsOn={1}
        events={events}
        onChange={setEvents}
        defaultView="week"
        editable
        renderEvent={({ event }) => (
          <div className="flex h-full flex-col px-1.5 py-1 text-xs leading-tight text-white">
            <strong className="truncate">{event.title}</strong>
            <span className="opacity-80">
              {event.data?.assignee} · {event.data?.points} {t.points}
            </span>
          </div>
        )}
      />
    </div>
  );
}

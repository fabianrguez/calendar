import { Calendar, type CalendarEvent, type SlotSelectEvent } from "@fabianrguez/calendar-react";
import { useState } from "react";
import { at, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const copy = {
  es: {
    busy: "Ocupado",
    mine: "Tu reserva",
    help: (
      <>
        Calendario de solo lectura (<code>draggable={false}</code>, <code>resizable={false}</code>) usado como selector
        de disponibilidad con <code>onSlotSelect</code> y <code>renderEvent</code>.
      </>
    ),
    bookingFor: "Reserva para",
    confirmed: "¡Reserva confirmada!",
    confirm: "Confirmar",
    remove: "Quitar",
    pickFree: "{t.pickFree}",
  },
  en: {
    busy: "Busy",
    mine: "Your booking",
    help: (
      <>
        Read-only calendar (<code>draggable={false}</code>, <code>resizable={false}</code>) used as an availability
        picker with <code>onSlotSelect</code> and <code>renderEvent</code>.
      </>
    ),
    bookingFor: "Booking for",
    confirmed: "Booking confirmed!",
    confirm: "Confirm",
    remove: "Remove",
    pickFree: "Pick a free hour.",
  },
};

const busy = (title: string): CalendarEvent[] => [
  { id: "b1", title, start: at(0, 10), end: at(0, 12), color: "#94a3b8", data: { busy: true } },
  { id: "b2", title, start: at(1, 9), end: at(1, 10), color: "#94a3b8", data: { busy: true } },
  { id: "b3", title, start: at(1, 15), end: at(1, 17), color: "#94a3b8", data: { busy: true } },
  { id: "b4", title, start: at(2, 11), end: at(2, 14), color: "#94a3b8", data: { busy: true } },
];

/** Read-only availability picker: busy blocks can't be moved; clicking a free hour selects it. */
export function BookingExample() {
  const lang = useLang();
  const t = copy[lang];
  const [events, setEvents] = useState<CalendarEvent[]>(() => busy(t.busy));
  const mine = events.find((e) => e.id === "mine");

  const pick = ({ start, end }: SlotSelectEvent) => {
    const clash = events.some((e) => e.id !== "mine" && e.start < end && e.end > start);

    if (clash || start < new Date()) return;

    setEvents([...events.filter((e) => e.id !== "mine"), { id: "mine", title: t.mine, start, end, color: "#16a34a" }]);
  };

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-slate-600">{t.help}</p>
      <Calendar
        labels={labelsFor(lang)}
        locale={localeFor(lang)}
        weekStartsOn={1}
        defaultView="week"
        views={["week"]}
        events={events}
        dayStartHour={9}
        dayEndHour={19}
        slotMinutes={60}
        timeGridHeight={520}
        hour12={false}
        draggable={false}
        resizable={false}
        onSlotSelect={pick}
        classNames={{ event: "!border-l-0" }}
        renderEvent={({ event }) =>
          event.data?.busy ? (
            <div className="h-full text-[11px] text-slate-500 [background:repeating-linear-gradient(45deg,transparent,transparent_6px,rgb(0_0_0/.05)_6px,rgb(0_0_0/.05)_12px)]">
              {event.title}
            </div>
          ) : (
            <div className="font-semibold text-green-800">✓ {event.title}</div>
          )
        }
      />
      <div className="flex items-center gap-3 text-sm">
        {mine ? (
          <>
            <span>
              {t.bookingFor}{" "}
              <b>
                {mine.start.toLocaleString(localeFor(lang), {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </b>
            </span>
            <button
              type="button"
              className="rounded-md bg-green-600 px-3 py-1 text-white hover:bg-green-700"
              onClick={() => alert(t.confirmed)}
            >
              {t.confirm}
            </button>
            <button
              type="button"
              className="text-slate-500 hover:underline"
              onClick={() => setEvents(events.filter((e) => e.id !== "mine"))}
            >
              {t.remove}
            </button>
          </>
        ) : (
          <span className="text-slate-500">Elige una hora libre.</span>
        )}
      </div>
    </div>
  );
}

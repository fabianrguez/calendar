import { Calendar, useCalendarStore } from "@fabianrguez/calendar-react";
import { initialEvents, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const copy = {
  es: {
    add: "Añadir reunión",
    undo: "Deshacer",
    redo: "Rehacer",
    count: (n: number) => `${n} eventos esta semana`,
    title: "Reunión rápida",
  },
  en: {
    add: "Add meeting",
    undo: "Undo",
    redo: "Redo",
    count: (n: number) => `${n} events this week`,
    title: "Quick meeting",
  },
};

/** Changes events from outside the calendar with `useCalendarStore`. */
export function StoreExample() {
  const lang = useLang();
  const t = copy[lang];
  const { store, calendarProps, events } = useCalendarStore({ defaultEvents: initialEvents(lang), undoRedo: true });

  const now = new Date();
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() - ((now.getDay() + 6) % 7));
  const sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 7);
  void events; // re-render on every change so the counter stays fresh
  const thisWeek = store.getEventsInRange({ start: monday, end: sunday });

  const addMeeting = () => {
    const start = new Date();

    start.setMinutes(0, 0, 0);
    store.addEvent({ title: t.title, start, end: new Date(start.getTime() + 3_600_000), color: "#8b5cf6" });
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button type="button" className="rounded-md border px-3 py-1.5 hover:bg-zinc-100" onClick={addMeeting}>
          {t.add}
        </button>
        <button
          type="button"
          disabled={!store.canUndo()}
          className="rounded-md border px-3 py-1.5 hover:bg-zinc-100 disabled:opacity-40"
          onClick={store.undo}
        >
          {t.undo}
        </button>
        <button
          type="button"
          disabled={!store.canRedo()}
          className="rounded-md border px-3 py-1.5 hover:bg-zinc-100 disabled:opacity-40"
          onClick={store.redo}
        >
          {t.redo}
        </button>
        <span className="text-zinc-500">{t.count(thisWeek.length)}</span>
      </div>
      <Calendar {...calendarProps} labels={labelsFor(lang)} locale={localeFor(lang)} weekStartsOn={1} editable />
    </div>
  );
}

import {
  Calendar,
  type CalendarEvent,
  type EventFormRenderContext,
  type RecurrenceFrequency,
  type RecurrenceScope,
} from "@fabianrguez/calendar-react";
import { useState } from "react";
import { initialEvents, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const COLORS = ["#3b82f6", "#8b5cf6", "#10b981", "#f59e0b", "#ef4444", "#ec4899"];
const pad = (n: number) => String(n).padStart(2, "0");
const day = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const time = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

const merge = (d: string, t = "00:00") => {
  const [y, m, dd] = d.split("-").map(Number);
  const [h, mi] = t.split(":").map(Number);

  return new Date(y, m - 1, dd, h, mi);
};

const copy = {
  es: {
    edit: "Editar",
    create: "Crear",
    editEvent: "Editar evento",
    newEvent: "Nuevo evento",
    close: "Cerrar",
    titlePlaceholder: "Añade un título",
    allDay: "Todo el día",
    repeat: "Repetir",
    applyTo: "Aplicar cambios a",
    notes: "Notas",
    remove: "Eliminar",
    save: "Guardar",
    repeatOptions: { none: "Nunca", daily: "Cada día", weekly: "Cada semana", monthly: "Cada mes" },
    scopes: { this: "Solo este", following: "Este y siguientes", all: "Todos" },
    intro: (
      <>
        El formulario por defecto está reemplazado con <code>renderEventForm</code>: un panel lateral propio que usa
        <code> submit(values, {"{ scope }"})</code>, <code>remove(scope)</code> y <code>cancel()</code>. Haz clic en un
        día, arrastra un rango o edita un evento (también uno recurrente).
      </>
    ),
  },
  en: {
    edit: "Edit",
    create: "Create",
    editEvent: "Edit event",
    newEvent: "New event",
    close: "Close",
    titlePlaceholder: "Add a title",
    allDay: "All day",
    repeat: "Repeat",
    applyTo: "Apply changes to",
    notes: "Notes",
    remove: "Delete",
    save: "Save",
    repeatOptions: { none: "Never", daily: "Every day", weekly: "Every week", monthly: "Every month" },
    scopes: { this: "This event", following: "This and following", all: "All events" },
    intro: (
      <>
        The default form is replaced with <code>renderEventForm</code>: a custom side sheet that uses
        <code> submit(values, {"{ scope }"})</code>, <code>remove(scope)</code> and <code>cancel()</code>. Click a day,
        drag a range or edit an event (a recurring one too).
      </>
    ),
  },
};

const REPEAT: (keyof typeof copy.es.repeatOptions)[] = ["none", "daily", "weekly", "monthly"];
const SCOPES: RecurrenceScope[] = ["this", "following", "all"];

/** A completely custom side sheet. It only needs `submit`, `cancel` and `remove` from the context. */
function Sheet({ event, initial: draft, submit, cancel, remove }: EventFormRenderContext) {
  const t = copy[useLang()];
  const [title, setTitle] = useState(event?.title ?? "");
  const [notes, setNotes] = useState(event?.description ?? "");
  const [color, setColor] = useState(event?.color ?? COLORS[0]);
  const [allDay, setAllDay] = useState(!!draft.allDay);
  const [date, setDate] = useState(day(draft.start));
  const [endDate, setEndDate] = useState(day(draft.allDay ? new Date(draft.end.getTime() - 1) : draft.end));
  const [from, setFrom] = useState(time(draft.start));
  const [to, setTo] = useState(time(draft.end));
  const [repeat, setRepeat] = useState<RecurrenceFrequency | "none">(event?.recurrence?.freq ?? "none");
  const [scope, setScope] = useState<RecurrenceScope>("this");
  const recurring = !!event?.seriesId;

  // ISO date and HH:MM strings sort chronologically.
  const later = (a: string, b: string) => (a.localeCompare(b) >= 0 ? a : b);

  const save = () => {
    if (!title.trim()) return;
    const start = allDay ? merge(date) : merge(date, from);
    const end = allDay ? merge(later(endDate, date)) : merge(date, later(to, from));

    const values: Partial<CalendarEvent> & { title: string } = {
      title: title.trim(),
      description: notes || undefined,
      color,
      allDay,
      start,
      end: allDay
        ? new Date(end.getFullYear(), end.getMonth(), end.getDate() + 1)
        : end > start
          ? end
          : new Date(start.getTime() + 3_600_000),
    };

    if (!(recurring && scope === "this")) {
      values.recurrence = repeat === "none" ? undefined : { ...event?.recurrence, freq: repeat };
    }

    submit(values, { scope });
  };

  const field =
    "w-full rounded-lg border border-zinc-200 bg-zinc-50 px-3 py-2 text-sm outline-none focus:border-zinc-400 focus:bg-white";

  const seg = (on: boolean) =>
    `flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition ${on ? "bg-white shadow text-zinc-900" : "text-zinc-500 hover:text-zinc-800"}`;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-zinc-900/30 backdrop-blur-[2px]"
      onClick={cancel}
      onKeyDown={(e) => e.key === "Escape" && cancel()}
    >
      <aside
        role="dialog"
        aria-label={event ? t.edit : t.create}
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-sm animate-[slide_.2s_ease-out] flex-col gap-4 overflow-y-auto bg-white p-6 shadow-2xl"
      >
        <style>{`@keyframes slide{from{transform:translateX(24px);opacity:0}to{transform:none;opacity:1}}`}</style>
        <header className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-zinc-900">{event ? t.editEvent : t.newEvent}</h3>
          <button
            type="button"
            onClick={cancel}
            aria-label={t.close}
            className="rounded-full px-2 text-xl leading-none text-zinc-400 hover:bg-zinc-100"
          >
            ×
          </button>
        </header>
        <input
          autoFocus
          className={`${field} text-base font-medium`}
          placeholder={t.titlePlaceholder}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="flex gap-2">
          {COLORS.map((c) => (
            <button
              type="button"
              key={c}
              aria-label={c}
              onClick={() => setColor(c)}
              style={{ background: c }}
              className={`size-6 rounded-full ring-offset-2 transition ${color === c ? "ring-2 ring-zinc-900" : ""}`}
            />
          ))}
        </div>
        <label className="flex items-center justify-between text-sm text-zinc-700">
          {t.allDay}
          <input type="checkbox" className="size-4" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} />
        </label>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="date"
            className={`${field} ${allDay ? "" : "col-span-2"}`}
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
          {allDay ? (
            <input
              type="date"
              className={field}
              value={endDate}
              min={date}
              onChange={(e) => setEndDate(e.target.value)}
            />
          ) : (
            <>
              <input type="time" className={field} value={from} onChange={(e) => setFrom(e.target.value)} />
              <input type="time" className={field} value={to} onChange={(e) => setTo(e.target.value)} />
            </>
          )}
        </div>
        <div>
          <p className="mb-1 text-xs font-medium text-zinc-500">{t.repeat}</p>
          <div className="flex gap-1 rounded-lg bg-zinc-100 p-1" aria-disabled={recurring && scope === "this"}>
            {REPEAT.map((r) => (
              <button
                type="button"
                key={r}
                disabled={recurring && scope === "this"}
                onClick={() => setRepeat(r)}
                className={seg(repeat === r)}
              >
                {t.repeatOptions[r]}
              </button>
            ))}
          </div>
        </div>
        {recurring && (
          <div>
            <p className="mb-1 text-xs font-medium text-zinc-500">{t.applyTo}</p>
            <div className="flex gap-1 rounded-lg bg-zinc-100 p-1">
              {SCOPES.map((s) => (
                <button type="button" key={s} onClick={() => setScope(s)} className={seg(scope === s)}>
                  {t.scopes[s]}
                </button>
              ))}
            </div>
          </div>
        )}
        <textarea
          className={field}
          rows={4}
          placeholder={t.notes}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        <footer className="mt-auto flex items-center justify-between pt-2">
          {remove ? (
            <button
              type="button"
              onClick={() => remove(scope)}
              className="text-sm font-medium text-red-600 hover:underline"
            >
              {t.remove}
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={save}
            className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-700"
          >
            {t.save}
          </button>
        </footer>
      </aside>
    </div>
  );
}

export function CustomModalExample() {
  const lang = useLang();

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-slate-600">{copy[lang].intro}</p>
      <Calendar
        labels={labelsFor(lang)}
        locale={localeFor(lang)}
        weekStartsOn={1}
        defaultEvents={initialEvents(lang)}
        editable
        renderEventForm={(ctx) => <Sheet {...ctx} />}
      />
    </div>
  );
}

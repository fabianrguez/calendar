import {
  addDays,
  type CalendarEvent,
  type RecurrenceFrequency,
  type RecurrenceRule,
  type RecurrenceScope,
  startOfDay,
  type WeekDay,
} from "@fabianrguez/calendar-core";
import { type FormEvent, useRef, useState } from "react";
import { useFocusScope } from "./hooks/use-focus-scope";
import type { EventFormRenderContext } from "./types";
import { cn, fromInputValue, toInputValue } from "./utils";

/** Default create/edit dialog. Replace it with `renderEventForm`. */
export function EventForm({
  event,
  initial,
  submit,
  cancel,
  remove,
  labels,
  classNames,
  calendars,
  resources,
  animated = true,
}: EventFormRenderContext & { animated?: boolean }) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useFocusScope(dialogRef, { trap: true });
  const [title, setTitle] = useState(event?.title ?? "");
  const [description, setDescription] = useState(event?.description ?? "");
  const [allDay, setAllDay] = useState(!!initial.allDay);
  const [start, setStart] = useState(initial.start);
  const [end, setEnd] = useState(initial.end);
  const [color, setColor] = useState(event?.color);
  const [calendarId, setCalendarId] = useState(event?.calendarId ?? calendars?.[0]?.id);
  const [resourceId, setResourceId] = useState(event?.resourceId ?? initial.resourceId);
  const shownColor = color ?? calendars?.find((c) => c.id === calendarId)?.color ?? "#3b82f6";
  const rule = event?.recurrence;
  const isOccurrence = !!event?.seriesId;
  const [scope, setScope] = useState<RecurrenceScope>(isOccurrence ? "this" : "all");
  const [freq, setFreq] = useState<RecurrenceFrequency | "none">(rule?.freq ?? "none");
  const [interval, setInterval] = useState(rule?.interval ?? 1);
  const [weekdays, setWeekdays] = useState<WeekDay[]>(rule?.byWeekday ?? [initial.start.getDay() as WeekDay]);
  const [until, setUntil] = useState(rule?.until ? toInputValue(rule.until, true) : "");
  const repeatDisabled = scope === "this" && isOccurrence;

  // All-day ends are stored exclusive; the form shows the inclusive last day.
  const shownEnd = allDay ? addDays(end, -1) : end;

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = title.trim();

    if (!trimmed) return;
    const s = allDay ? startOfDay(start) : start;
    let en = allDay ? addDays(startOfDay(shownEnd), 1) : end;

    if (en <= s) en = allDay ? addDays(s, 1) : new Date(s.getTime() + 60 * 60_000);

    const values: Partial<Omit<CalendarEvent, "id">> & { title: string } = {
      title: trimmed,
      description: description.trim() || undefined,
      allDay,
      start: s,
      end: en,
      color,
    };

    if (calendars?.length) values.calendarId = calendarId;
    if (resources?.length) values.resourceId = resourceId;

    if (!repeatDisabled) {
      const recurrence: RecurrenceRule | undefined =
        freq === "none"
          ? undefined
          : {
              freq,
              interval: interval > 1 ? Math.floor(interval) : undefined,
              byWeekday:
                freq === "weekly" ? (weekdays.length ? [...weekdays].sort() : [s.getDay() as WeekDay]) : undefined,
              until: until ? (fromInputValue(until) ?? undefined) : undefined,
              count: rule?.count,
              exceptions: rule?.exceptions,
            };

      values.recurrence = recurrence;
    }

    submit(values, { scope });
  };

  const input = "w-full rounded-[var(--cal-radius,0.375rem)] border border-slate-300 px-2 py-1 text-sm";

  return (
    <div
      data-cal-animated={animated || undefined}
      className={cn(
        "cal-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4",
        classNames.overlay,
      )}
      onClick={cancel}
      onKeyDown={(e) => e.key === "Escape" && cancel()}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={event ? labels.editEvent : labels.newEvent}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "cal-dialog w-full max-w-md rounded-[calc(var(--cal-radius,0.375rem)*1.5)] bg-white p-4 shadow-xl",
          classNames.form,
        )}
      >
        <form onSubmit={onSubmit} className="flex flex-col gap-3">
          <h3 className="text-base font-semibold text-slate-800">{event ? labels.editEvent : labels.newEvent}</h3>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            {labels.title}
            <input
              autoFocus
              className={cn(input, classNames.input)}
              value={title}
              placeholder={labels.titlePlaceholder}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={allDay} onChange={(e) => setAllDay(e.target.checked)} />
            {labels.allDay}
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
              {labels.start}
              <input
                className={cn(input, classNames.input)}
                type={allDay ? "date" : "datetime-local"}
                value={toInputValue(start, allDay)}
                onChange={(e) => {
                  const d = fromInputValue(e.target.value);

                  if (!d) return;
                  // Keep the duration when the start moves.
                  setEnd(new Date(end.getTime() + (d.getTime() - start.getTime())));
                  setStart(d);
                }}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
              {labels.end}
              <input
                className={cn(input, classNames.input)}
                type={allDay ? "date" : "datetime-local"}
                value={toInputValue(shownEnd, allDay)}
                onChange={(e) => {
                  const d = fromInputValue(e.target.value);

                  if (d) setEnd(allDay ? addDays(d, 1) : d);
                }}
              />
            </label>
          </div>
          <fieldset disabled={repeatDisabled} className="flex flex-col gap-2 disabled:opacity-50">
            <div className="flex items-center gap-2">
              <select
                aria-label={labels.repeat}
                className={cn(input, "flex-1", classNames.input)}
                value={freq}
                onChange={(e) => setFreq(e.target.value as RecurrenceFrequency | "none")}
              >
                <option value="none">{labels.repeatNone}</option>
                {(Object.keys(labels.repeatFrequencies) as RecurrenceFrequency[]).map((f) => (
                  <option key={f} value={f}>
                    {labels.repeatFrequencies[f]}
                  </option>
                ))}
              </select>
              {freq !== "none" && (
                <label className="flex items-center gap-1 text-xs text-slate-600">
                  {labels.repeatEvery}
                  <input
                    type="number"
                    min={1}
                    aria-label={labels.repeatEvery}
                    className={cn(input, "w-14", classNames.input)}
                    value={interval}
                    onChange={(e) => setInterval(Math.max(1, Number(e.target.value) || 1))}
                  />
                  {labels.repeatUnits[freq]}
                </label>
              )}
            </div>
            {freq === "weekly" && (
              <div className="flex items-center gap-1" role="group" aria-label={labels.repeatOn}>
                {labels.weekdaysShort.map((name, i) => {
                  const on = weekdays.includes(i as WeekDay);

                  return (
                    <button
                      key={i}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setWeekdays(on ? weekdays.filter((d) => d !== i) : [...weekdays, i as WeekDay])}
                      className={cn(
                        "h-7 w-7 rounded-full border text-xs",
                        on
                          ? "border-[color:var(--cal-accent,#2563eb)] bg-[color:var(--cal-accent,#2563eb)] text-white"
                          : "border-slate-300 hover:bg-slate-100",
                        classNames.button,
                      )}
                    >
                      {name}
                    </button>
                  );
                })}
              </div>
            )}
            {freq !== "none" && (
              <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                {labels.repeatUntil}
                <input
                  type="date"
                  className={cn(input, "w-auto", classNames.input)}
                  value={until}
                  onChange={(e) => setUntil(e.target.value)}
                />
              </label>
            )}
          </fieldset>
          <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
            {labels.description}
            <textarea
              className={cn(input, classNames.input)}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </label>
          {!!calendars?.length && (
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
              {labels.calendar}
              <select
                className={cn(input, classNames.input)}
                value={calendarId ?? ""}
                onChange={(e) => setCalendarId(e.target.value || undefined)}
              >
                {calendars.map((cal) => (
                  <option key={cal.id} value={cal.id}>
                    {cal.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!!resources?.length && (
            <label className="flex flex-col gap-1 text-xs font-medium text-slate-600">
              {labels.resource}
              <select
                className={cn(input, classNames.input)}
                value={resourceId ?? ""}
                onChange={(e) => setResourceId(e.target.value || undefined)}
              >
                <option value="">{labels.unassigned}</option>
                {resources.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            <input type="color" aria-label="Color" value={shownColor} onChange={(e) => setColor(e.target.value)} />
          </label>
          {isOccurrence && (
            <div
              role="radiogroup"
              aria-label={labels.editRecurring}
              className="flex flex-col gap-1 text-sm text-slate-700"
            >
              {(["this", "following", "all"] as const).map((v) => (
                <label key={v} className="flex items-center gap-2">
                  <input type="radio" name="cal-scope" checked={scope === v} onChange={() => setScope(v)} />
                  {{ this: labels.scopeThis, following: labels.scopeFollowing, all: labels.scopeAll }[v]}
                </label>
              ))}
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <div>
              {remove && (
                <button
                  type="button"
                  onClick={() => remove(scope)}
                  className={cn(
                    "rounded-[var(--cal-radius,0.375rem)] px-3 py-1 text-sm text-red-600 hover:bg-red-50",
                    classNames.button,
                  )}
                >
                  {labels.remove}
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={cancel}
                className={cn(
                  "rounded-[var(--cal-radius,0.375rem)] border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100",
                  classNames.button,
                )}
              >
                {labels.cancel}
              </button>
              <button
                type="submit"
                className={cn(
                  "rounded-[var(--cal-radius,0.375rem)] bg-[color:var(--cal-accent,#2563eb)] px-3 py-1 text-sm text-white hover:bg-[color:var(--cal-accent-hover,#1d4ed8)]",
                  classNames.button,
                )}
              >
                {labels.save}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

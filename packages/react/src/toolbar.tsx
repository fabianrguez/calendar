import type { CalendarView } from "@fabianrguez/calendar-core";
import { addDays, dateOfWeek, getVisibleRange, getWeekNumber } from "@fabianrguez/calendar-core";
import { useRef, useState } from "react";
import { useCalendar } from "./context";
import { formatDate } from "./format";
import { Popover } from "./popover";
import type { ToolbarRenderContext } from "./types";
import { cn, toInputValue } from "./utils";

export function useViewTitle(
  view: CalendarView,
  date: Date,
  weekStartsOn: 0 | 1 | 2 | 3 | 4 | 5 | 6,
  locale?: string,
  agendaDays = 30,
  dayCount = 3,
) {
  if (view === "month") return formatDate(date, { month: "long", year: "numeric" }, locale);
  if (view === "year") return String(date.getFullYear());

  if (view === "day" || view === "timeline")
    return formatDate(date, { weekday: "long", day: "numeric", month: "long", year: "numeric" }, locale);

  return rangeTitle(getVisibleRange(view, date, weekStartsOn, agendaDays, dayCount), locale);
}

/** "1 Mar – 7 Mar 2025" for a range with an exclusive end. */
export function rangeTitle({ start, end }: { start: Date; end: Date }, locale?: string) {
  const last = addDays(end, -1);
  const sameYear = start.getFullYear() === last.getFullYear();

  const from = formatDate(
    start,
    sameYear ? { day: "numeric", month: "short" } : { day: "numeric", month: "short", year: "numeric" },
    locale,
  );

  return `${from} – ${formatDate(last, { day: "numeric", month: "short", year: "numeric" }, locale)}`;
}

/** Jump to any year, month, ISO week or date. */
function DatePicker({ anchor, onClose }: { anchor: DOMRect; onClose: () => void }) {
  const c = useCalendar();
  const [year, setYear] = useState(c.date.getFullYear());

  const go = (d: Date) => {
    c.setDate(d);
    onClose();
  };

  const field = "w-full rounded-[var(--cal-radius,0.375rem)] border border-slate-300 px-2 py-1 text-sm";

  return (
    <Popover anchor={anchor} onClose={onClose} label={c.labels.goTo} className={cn("w-64", c.classNames.popover)}>
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          aria-label={`${c.labels.previous} ${c.labels.goToYear}`}
          onClick={() => setYear(year - 1)}
          className="rounded px-2 py-0.5 hover:bg-slate-100"
        >
          ‹
        </button>
        <input
          type="number"
          aria-label={c.labels.goToYear}
          value={year}
          onChange={(e) => e.target.value && setYear(+e.target.value)}
          className="w-20 rounded-[var(--cal-radius,0.375rem)] border border-transparent px-1 text-center font-semibold hover:border-slate-300"
        />
        <button
          type="button"
          aria-label={`${c.labels.next} ${c.labels.goToYear}`}
          onClick={() => setYear(year + 1)}
          className="rounded px-2 py-0.5 hover:bg-slate-100"
        >
          ›
        </button>
      </div>
      <div className="mb-3 grid grid-cols-3 gap-1">
        {Array.from({ length: 12 }, (_, m) => {
          const current = year === c.date.getFullYear() && m === c.date.getMonth();
          const last = new Date(year, m + 1, 0).getDate();

          return (
            <button
              key={m}
              type="button"
              aria-pressed={current}
              onClick={() => go(new Date(year, m, Math.min(c.date.getDate(), last)))}
              className={cn(
                "rounded-[var(--cal-radius,0.375rem)] px-1 py-1.5 text-xs capitalize hover:bg-slate-100",
                current && "bg-[color:var(--cal-accent,#2563eb)] text-white hover:bg-[color:var(--cal-accent,#2563eb)]",
              )}
            >
              {formatDate(new Date(year, m, 1), { month: "short" }, c.locale)}
            </button>
          );
        })}
      </div>
      <div className="grid grid-cols-2 gap-2 text-xs text-slate-500">
        <label className="flex flex-col gap-0.5">
          {c.labels.goToWeek}
          <input
            type="number"
            min={1}
            max={53}
            defaultValue={getWeekNumber(c.date)}
            className={field}
            onKeyDown={(e) => {
              if (e.key === "Enter" && e.currentTarget.value)
                go(dateOfWeek(year, Math.min(53, Math.max(1, +e.currentTarget.value))));
            }}
          />
        </label>
        <label className="flex flex-col gap-0.5">
          {c.labels.goToDate}
          <input
            type="date"
            defaultValue={toInputValue(c.date, true)}
            className={field}
            onChange={(e) => {
              const [y, m, d] = e.target.value.split("-").map(Number);

              if (y) go(new Date(y, m - 1, d));
            }}
          />
        </label>
      </div>
    </Popover>
  );
}

export function Toolbar() {
  const c = useCalendar();
  const [picker, setPicker] = useState<DOMRect | null>(null);
  const wasOpen = useRef(false);
  const closePicker = () => setPicker(null);
  const title = c.title;
  const viewLabel = (v: string) => c.customViews[v]?.label ?? c.labels.views[v as CalendarView];

  const ctx: ToolbarRenderContext = {
    date: c.date,
    view: c.view,
    views: c.views,
    viewLabel,
    title,
    labels: c.labels,
    classNames: c.classNames,
    setView: c.setView,
    setDate: c.setDate,
    prev: c.prev,
    next: c.next,
    today: () => c.setDate(new Date()),
    undo: c.undo,
    redo: c.redo,
    canUndo: c.canUndo,
    canRedo: c.canRedo,
    print: c.print,
  };

  if (c.props.renderToolbar) return <>{c.props.renderToolbar(ctx)}</>;

  const btn =
    "rounded-[var(--cal-radius,0.375rem)] border border-slate-300 bg-white px-2.5 py-1 text-sm text-slate-700 transition-colors duration-150 hover:bg-slate-100";

  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 p-2 print:hidden",
        c.classNames.toolbar,
      )}
    >
      <div className={cn("flex items-center gap-1", c.classNames.toolbarGroup)}>
        <button type="button" className={cn(btn, c.classNames.button)} onClick={ctx.today}>
          {c.labels.today}
        </button>
        <button
          type="button"
          aria-label={c.labels.previous}
          className={cn(btn, c.classNames.button)}
          onClick={ctx.prev}
        >
          ‹
        </button>
        <button type="button" aria-label={c.labels.next} className={cn(btn, c.classNames.button)} onClick={ctx.next}>
          ›
        </button>
      </div>
      <h2 aria-live="polite" className={cn("text-base font-semibold text-slate-800", c.classNames.toolbarTitle)}>
        {c.props.datePicker === false ? (
          title
        ) : (
          <button
            type="button"
            aria-haspopup="dialog"
            aria-label={`${title}. ${c.labels.goTo}`}
            title={c.labels.goTo}
            onPointerDown={() => (wasOpen.current = !!picker)}
            onClick={(e) => {
              const open = wasOpen.current;

              wasOpen.current = false;
              if (!open) setPicker(e.currentTarget.getBoundingClientRect());
            }}
            className="rounded-[var(--cal-radius,0.375rem)] px-2 py-0.5 first-letter:uppercase transition-colors hover:bg-slate-100"
          >
            {title}
          </button>
        )}
      </h2>
      {picker && <DatePicker anchor={picker} onClose={closePicker} />}
      <div className="flex max-w-full flex-wrap items-center justify-end gap-2">
        {(c.undoRedo || c.printable) && (
          <div role="group" className={cn("flex items-center gap-1", c.classNames.toolbarGroup)}>
            {c.undoRedo && (
              <>
                <button
                  type="button"
                  aria-label={c.labels.undo}
                  title={c.labels.undo}
                  disabled={!c.canUndo}
                  className={cn(btn, "disabled:opacity-40", c.classNames.button)}
                  onClick={c.undo}
                >
                  ↶
                </button>
                <button
                  type="button"
                  aria-label={c.labels.redo}
                  title={c.labels.redo}
                  disabled={!c.canRedo}
                  className={cn(btn, "disabled:opacity-40", c.classNames.button)}
                  onClick={c.redo}
                >
                  ↷
                </button>
              </>
            )}
            {c.printable && (
              <button type="button" className={cn(btn, c.classNames.button)} onClick={c.print}>
                {c.labels.print}
              </button>
            )}
          </div>
        )}
        <div role="group" className={cn("flex max-w-full flex-wrap items-center gap-1", c.classNames.toolbarGroup)}>
          {c.views.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={v === c.view}
              className={cn(
                btn,
                c.classNames.button,
                v === c.view &&
                  "border-[color:var(--cal-accent,#2563eb)] bg-[color:var(--cal-accent,#2563eb)] text-white hover:bg-[color:var(--cal-accent,#2563eb)]",
                v === c.view && c.classNames.buttonActive,
              )}
              onClick={() => c.setView(v)}
            >
              {viewLabel(v)}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

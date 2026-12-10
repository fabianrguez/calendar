import {
  addDays,
  addMonths,
  type BarSegment,
  businessIntervals,
  eventUtils,
  getMonthGrid,
  getWeekNumber,
  isSameDay,
  isSameMonth,
  setMinutesOfDay,
} from "@fabianrguez/calendar-core";
import type { KeyboardEvent } from "react";
import { BarsLayer, laneSpace } from "./bars-layer";
import { useCalendar } from "./context";
import { EventView } from "./event-view";
import { formatDate } from "./format";
import { previewCoversDay } from "./interactions";
import { cn, toInputValue } from "./utils";

/** Height taken by the day number inside a cell (button + padding). */
const NUMBER_HEIGHT = 30;

function DayCell({
  day,
  col,
  bars,
  lanes,
  max,
}: {
  day: Date;
  col: number;
  bars: BarSegment[];
  lanes: number;
  max: number;
}) {
  const c = useCalendar();
  const dayEvents = eventUtils.eventsOnDay(c.events, day);
  const singles = dayEvents.filter((e) => !eventUtils.isBarEvent(e));
  const visible = singles.slice(0, Math.max(0, max - lanes));
  const barsShown = bars.filter((b) => b.start <= col && b.end >= col).length;
  const hidden = dayEvents.length - barsShown - visible.length;
  const today = isSameDay(day, new Date());
  const outside = !isSameMonth(day, c.date);
  const canDrill = c.views.includes("day");
  const over = !!c.preview && c.preview.mode !== "resize" && previewCoversDay(c.preview, day);
  const closed = c.businessHours.length > 0 && businessIntervals(c.businessHours, day).length === 0;
  const popoverMore = c.props.moreLinkAction !== "day";

  const drill = (e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    if (c.consumeClick()) return;
    c.setDate(day);
    c.setView("day");
  };

  const more = (e: { stopPropagation: () => void; currentTarget: HTMLElement }) => {
    if (!popoverMore) return drill(e);
    e.stopPropagation();
    if (!c.consumeClick()) c.showMore(day, e.currentTarget);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.target !== e.currentTarget) return;

    const step =
      e.key === "ArrowLeft"
        ? -1
        : e.key === "ArrowRight"
          ? 1
          : e.key === "ArrowUp"
            ? -7
            : e.key === "ArrowDown"
              ? 7
              : 0;

    if (step) {
      e.preventDefault();
      let next = addDays(day, step);

      while (Math.abs(step) === 1 && c.hiddenDays.includes(next.getDay() as never) && c.hiddenDays.length < 7)
        next = addDays(next, step);

      c.focusDay(next);
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      c.focusDay(addMonths(day, e.key === "PageUp" ? -1 : 1));
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      c.selectSlot({ start: setMinutesOfDay(day, 9 * 60), end: setMinutesOfDay(day, 10 * 60), allDay: false });
    }
  };

  return (
    <div
      role="gridcell"
      data-cal-target="day"
      data-date={toInputValue(day, true)}
      data-today={today || undefined}
      data-outside-month={outside || undefined}
      data-drop-over={over || undefined}
      data-non-business={closed || undefined}
      tabIndex={isSameDay(day, c.date) ? 0 : -1}
      aria-label={formatDate(day, { dateStyle: "full" }, c.locale)}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => c.begin({ type: "select" }, e)}
      onClick={() =>
        !c.consumeClick() &&
        c.selectSlot({ start: setMinutesOfDay(day, 9 * 60), end: setMinutesOfDay(day, 10 * 60), allDay: false })
      }
      className={cn(
        "flex min-h-24 flex-col gap-0.5 border-r border-b border-slate-200 p-1 transition-colors duration-150 data-[outside-month]:bg-slate-50 data-[outside-month]:text-slate-400",
        "data-[drop-over]:bg-[color:var(--cal-accent-soft,#eff6ff)] data-[drop-over]:ring-2 data-[drop-over]:ring-inset data-[drop-over]:ring-[color:var(--cal-accent-soft-ring,#93c5fd)]",
        "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[color:var(--cal-accent-ring,#3b82f6)]",
        c.allowAdd && "cursor-pointer hover:bg-slate-50",
        closed && cn("bg-slate-100/70", c.classNames.nonBusinessHours),
        c.classNames.dayCell,
      )}
    >
      <button
        type="button"
        disabled={!canDrill}
        onClick={drill}
        aria-label={formatDate(day, { dateStyle: "full" }, c.locale)}
        data-today={today || undefined}
        className={cn(
          "mb-0.5 flex size-6 items-center justify-center self-start rounded-full text-xs font-medium enabled:hover:bg-slate-200",
          today &&
            "bg-[color:var(--cal-accent,#2563eb)] text-white enabled:hover:bg-[color:var(--cal-accent-hover,#1d4ed8)]",
          c.classNames.dayNumber,
        )}
      >
        {day.getDate()}
      </button>
      {lanes > 0 && <div aria-hidden style={{ height: laneSpace(lanes) - 2 }} className="shrink-0" />}
      {visible.map((e) => (
        <EventView key={e.id} event={e} view="month" compact className="truncate max-sm:px-1 max-sm:text-[10px]" />
      ))}
      {hidden > 0 && (
        <button
          type="button"
          disabled={!canDrill && !popoverMore}
          onClick={more}
          className={cn("self-start px-1 text-xs text-slate-500 enabled:hover:underline", c.classNames.moreLink)}
        >
          {c.labels.more(hidden)}
        </button>
      )}
    </div>
  );
}

function WeekRow({ full }: { full: Date[] }) {
  const c = useCalendar();
  const week = full.filter((d) => !c.hiddenDays.includes(d.getDay() as never));

  if (!week.length) return null;
  const cols = `${c.weekNumbers ? "2rem " : ""}repeat(${week.length}, minmax(0, 1fr))`;
  const max = c.props.maxEventsPerDay ?? 3;

  const inWeek = eventUtils
    .eventsInRange(c.events, { start: full[0], end: addDays(full[6], 1) })
    .filter(eventUtils.isBarEvent);

  const bars = eventUtils.layoutBars(inWeek, week).filter((b) => b.lane < max);
  const lanes = bars.length ? Math.max(...bars.map((b) => b.lane)) + 1 : 0;

  return (
    <div role="row" className="relative">
      <div className="grid" style={{ gridTemplateColumns: cols }}>
        {c.weekNumbers && (
          <div
            role="rowheader"
            className={cn(
              "flex items-start justify-center border-r border-b border-slate-200 pt-2 text-[11px] text-slate-400",
              c.classNames.weekNumber,
            )}
          >
            {c.labels.weekNumber(getWeekNumber(week[0]))}
          </div>
        )}
        {week.map((day, i) => (
          <DayCell key={day.getTime()} day={day} col={i} bars={bars} lanes={lanes} max={max} />
        ))}
      </div>
      {lanes > 0 && (
        <BarsLayer
          segments={bars}
          columns={week.length}
          left={c.weekNumbers ? "2rem" : "0px"}
          top={NUMBER_HEIGHT}
          view="month"
        />
      )}
    </div>
  );
}

export function MonthView() {
  const c = useCalendar();
  const weeks = getMonthGrid(c.date, c.weekStartsOn);

  return (
    <div role="grid" className={cn("border-t border-l border-slate-200", c.classNames.monthGrid)}>
      <div
        role="row"
        className="grid"
        style={{
          gridTemplateColumns: `${c.weekNumbers ? "2rem " : ""}repeat(${weeks[0].filter((d) => !c.hiddenDays.includes(d.getDay() as never)).length}, minmax(0, 1fr))`,
        }}
      >
        {c.weekNumbers && <div className="border-r border-b border-slate-200" />}
        {weeks[0]
          .filter((d) => !c.hiddenDays.includes(d.getDay() as never))
          .map((d) => (
            <div
              key={d.getDay()}
              role="columnheader"
              className={cn(
                "border-r border-b border-slate-200 py-1 text-center text-xs font-medium uppercase text-slate-500",
                c.classNames.weekdayHeader,
              )}
            >
              {formatDate(d, { weekday: "short" }, c.locale)}
            </div>
          ))}
      </div>
      {weeks.map((week) => (
        <WeekRow key={week[0].getTime()} full={week} />
      ))}
    </div>
  );
}

import {
  addDays,
  type CalendarEvent,
  eachDay,
  eventUtils,
  getWeekDays,
  getWeekNumber,
  isSameDay,
  layoutBars,
  layoutDay,
  minutesIntoDay,
  nonBusinessIntervals,
  setMinutesOfDay,
  startOfDay,
} from "@fabianrguez/calendar-core";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { BarsLayer } from "./bars-layer";
import { useCalendar } from "./context";
import { DayHeader } from "./day-header";
import { EventView } from "./event-view";
import { formatEventTime, formatTime } from "./format";
import { previewCoversDay } from "./interactions";
import { cn, toInputValue } from "./utils";

const MIN_BLOCK_PX = 18;
const COMPACT_PX = 40;

export function TimeGridView({ mode }: { mode: "week" | "day" | "days" }) {
  const c = useCalendar();
  const startHour = c.props.dayStartHour ?? 0;
  const endHour = c.props.dayEndHour ?? 24;
  const hourHeight = c.props.hourHeight ?? 48;

  const days =
    mode === "day"
      ? [startOfDay(c.date)]
      : mode === "days"
        ? eachDay(startOfDay(c.date), c.dayCount)
        : getWeekDays(c.date, c.weekStartsOn).filter((d) => !c.hiddenDays.includes(d.getDay() as never));

  const gridHeight = (endHour - startHour) * hourHeight;
  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);
  const gridStyle = { gridTemplateColumns: `3.5rem repeat(${days.length}, minmax(0, 1fr))` };

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;

    if (el) el.scrollTop = Math.max(0, ((c.props.scrollToHour ?? 8) - startHour) * hourHeight);
  }, [mode, startHour, hourHeight, c.props.scrollToHour]);

  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);

    return () => clearInterval(t);
  }, []);

  const allDay = eventUtils
    .eventsInRange(c.events, { start: days[0], end: addDays(days.at(-1)!, 1) })
    .filter((e) => e.allDay);

  const bars = layoutBars(allDay, days);
  const lanes = bars.length ? Math.max(...bars.map((b) => b.lane)) + 1 : 0;

  return (
    <div className="flex flex-col">
      <div className="grid border-b border-slate-200" style={gridStyle}>
        <div className={cn("flex items-end justify-center pb-1 text-[11px] text-slate-400", c.classNames.weekNumber)}>
          {c.weekNumbers && mode !== "day" && c.labels.weekNumber(getWeekNumber(days[0]))}
        </div>
        {days.map((d) => (
          <DayHeader key={d.getTime()} date={d} view={mode} />
        ))}
      </div>
      <div className="relative border-b border-slate-200">
        <div className={cn("grid", c.classNames.allDayRow)} style={gridStyle}>
          <div className="p-1 text-right text-[11px] text-slate-400">{c.labels.allDay}</div>
          {days.map((d) => (
            <AllDayCell key={d.getTime()} day={d} minHeight={Math.max(1, lanes) * 22 + 6} />
          ))}
        </div>
        {lanes > 0 && <BarsLayer segments={bars} columns={days.length} left="3.5rem" top={3} view={mode} />}
      </div>
      <div
        ref={scrollRef}
        data-cal-scroll
        className="overflow-y-auto"
        style={{ maxHeight: c.props.timeGridHeight ?? 640 }}
      >
        <div className={cn("grid", c.classNames.timeGrid)} style={{ ...gridStyle, height: gridHeight }}>
          <div className="relative">
            {hours.map((h, i) => (
              <div
                key={h}
                style={{ height: hourHeight }}
                className={cn("pr-1 text-right text-[11px] text-slate-400", c.classNames.timeLabel)}
              >
                {i > 0 && formatTime(new Date(2000, 0, 1, h), c.locale, c.hour12)}
              </div>
            ))}
          </div>
          {days.map((d) => (
            <DayColumn key={d.getTime()} day={d} mode={mode} now={now} hours={hours} />
          ))}
        </div>
      </div>
    </div>
  );
}

function AllDayCell({ day, minHeight }: { day: Date; minHeight: number }) {
  const c = useCalendar();
  const over = !!c.preview && c.preview.allDay && c.preview.mode !== "resize" && previewCoversDay(c.preview, day);

  return (
    <div
      data-cal-target="allDay"
      data-date={toInputValue(day, true)}
      data-drop-over={over || undefined}
      style={{ minHeight }}
      onPointerDown={(e) => c.begin({ type: "select" }, e)}
      onClick={() =>
        !c.consumeClick() && c.selectSlot({ start: startOfDay(day), end: addDays(startOfDay(day), 1), allDay: true })
      }
      className={cn(
        "border-l border-slate-200 transition-colors duration-150 data-[drop-over]:bg-[color:var(--cal-accent-soft,#eff6ff)]",
        c.allowAdd && "cursor-pointer hover:bg-slate-50",
      )}
    />
  );
}

interface ColumnProps {
  day: Date;
  mode: "week" | "day" | "days";
  now: Date;
  hours: number[];
}

function DayColumn({ day, mode, now, hours }: ColumnProps) {
  const c = useCalendar();
  const startHour = c.props.dayStartHour ?? 0;
  const endHour = c.props.dayEndHour ?? 24;
  const hourHeight = c.props.hourHeight ?? 48;
  const slot = c.props.slotMinutes ?? 30;
  const dayStart = startOfDay(day);
  const dayEnd = addDays(dayStart, 1);

  const positioned = layoutDay(c.events, day).filter(
    (p) => p.endMinutes > startHour * 60 && p.startMinutes < endHour * 60,
  );

  const px = (minutes: number) => ((minutes - startHour * 60) / 60) * hourHeight;
  const clampPx = (v: number) => Math.min(Math.max(v, 0), (endHour - startHour) * hourHeight);

  const onClick = (e: MouseEvent<HTMLElement>) => {
    if (c.consumeClick()) return;
    const raw = startHour * 60 + ((e.clientY - e.currentTarget.getBoundingClientRect().top) / hourHeight) * 60;
    const snapped = Math.min(Math.max(Math.floor(raw / slot) * slot, startHour * 60), endHour * 60 - slot);
    const start = setMinutesOfDay(day, snapped);

    c.selectSlot({ start, end: new Date(start.getTime() + 60 * 60_000), allDay: false });
  };

  const closed = c.businessHours.length ? nonBusinessIntervals(c.businessHours, day, startHour * 60, endHour * 60) : [];
  const nowTop = px(minutesIntoDay(now));
  const showNow = isSameDay(day, now) && nowTop >= 0 && nowTop <= (endHour - startHour) * hourHeight;

  const pv =
    c.preview &&
    c.preview.mode !== "resize" &&
    !c.preview.allDay &&
    c.preview.start < dayEnd &&
    c.preview.end > dayStart
      ? c.preview
      : null;

  const pvTop = pv ? clampPx(px(pv.start < dayStart ? 0 : minutesIntoDay(pv.start))) : 0;
  const pvBottom = pv ? clampPx(px(pv.end >= dayEnd ? 24 * 60 : minutesIntoDay(pv.end))) : 0;

  const pvEvent: CalendarEvent | null = pv
    ? { ...(c.dragEvent ?? { id: "", title: "" }), start: pv.start, end: pv.end, allDay: false }
    : null;

  return (
    <div
      data-cal-target="time"
      data-date={toInputValue(day, true)}
      data-today={isSameDay(day, now) || undefined}
      onPointerDown={(e) => c.begin({ type: "select" }, e)}
      onClick={onClick}
      className={cn("relative border-l border-slate-200", c.allowAdd && "cursor-pointer")}
    >
      {hours.map((h, i) => (
        <div
          key={h}
          style={{ top: i * hourHeight, height: hourHeight }}
          className={cn("pointer-events-none absolute inset-x-0 border-t border-slate-100", c.classNames.timeSlot)}
        />
      ))}
      {closed.map(([a, b]) => (
        <div
          key={a}
          aria-hidden
          data-non-business
          style={{ top: px(a), height: px(b) - px(a) }}
          className={cn("pointer-events-none absolute inset-x-0 bg-slate-100/70", c.classNames.nonBusinessHours)}
        />
      ))}
      {positioned.map((p) => {
        const top = clampPx(px(p.startMinutes));
        const bottom = clampPx(px(p.endMinutes));
        const startsHere = p.event.start >= dayStart;
        const endsHere = eventUtils.effectiveEnd(p.event) <= dayEnd;

        return (
          <EventView
            key={p.event.id}
            event={p.event}
            view={mode}
            handles={{ axis: "y", start: startsHere, end: endsHere }}
            compact={bottom - top < COMPACT_PX}
            style={{
              position: "absolute",
              top,
              height: Math.max(bottom - top, MIN_BLOCK_PX),
              left: `calc(${(p.column / p.columns) * 100}% + 1px)`,
              width: `calc(${100 / p.columns}% - 3px)`,
            }}
          />
        );
      })}
      {pv && pvEvent && (
        <div
          aria-hidden
          data-cal-preview
          style={{
            top: pvTop,
            height: Math.max(pvBottom - pvTop, MIN_BLOCK_PX),
            backgroundColor: `color-mix(in srgb, ${c.colorOf(pvEvent)} 30%, transparent)`,
            borderColor: c.colorOf(pvEvent),
          }}
          className="pointer-events-none absolute inset-x-0.5 z-20 overflow-hidden rounded border-2 px-1.5 py-0.5 text-xs text-slate-800"
        >
          {pvEvent.title && <div className="truncate font-medium">{pvEvent.title}</div>}
          <div className="truncate text-[11px] text-slate-600">{formatEventTime(pvEvent, c.locale, c.hour12)}</div>
        </div>
      )}
      {showNow && (
        <div
          aria-hidden
          style={{ top: nowTop }}
          className={cn("pointer-events-none absolute inset-x-0 z-10 h-0.5 bg-red-500", c.classNames.nowIndicator)}
        />
      )}
    </div>
  );
}

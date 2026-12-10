import {
  addDays,
  type CalendarEvent,
  eventUtils,
  isSameDay,
  layoutDay,
  minutesIntoDay,
  nonBusinessIntervals,
  setMinutesOfDay,
  startOfDay,
} from "@fabianrguez/calendar-core";
import { type MouseEvent, useEffect, useState } from "react";
import { useCalendar } from "./context";
import { EventView } from "./event-view";
import { formatEventTime, formatTime } from "./format";
import { cn, toInputValue } from "./utils";

const LABEL_WIDTH = "11rem";
const LANE_HEIGHT = 28;
const ROW_PADDING = 8;
const MIN_WIDTH_PX = 16;

/** One day, one row per resource, hours running left to right. */
export function TimelineView() {
  const c = useCalendar();
  const startHour = c.props.dayStartHour ?? 0;
  const endHour = c.props.dayEndHour ?? 24;
  const hourWidth = c.props.timelineHourWidth ?? 80;
  const day = startOfDay(c.date);
  const hours = Array.from({ length: endHour - startHour }, (_, i) => startHour + i);
  const trackWidth = hours.length * hourWidth;
  const known = new Set(c.resources.map((r) => r.id));

  const hasUnassigned = c.events.some(
    (e) => !e.allDay && (!e.resourceId || !known.has(e.resourceId)) && layoutDay([e], day).length > 0,
  );

  const rows: { id: string | undefined; title: string; subtitle?: string; color?: string }[] = [
    ...c.resources.map((r) => ({
      id: r.id as string | undefined,
      title: r.title,
      subtitle: r.subtitle,
      color: r.color,
    })),
    ...(hasUnassigned ? [{ id: undefined, title: c.labels.unassigned }] : []),
  ];

  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);

    return () => clearInterval(t);
  }, []);

  const template = { gridTemplateColumns: `${LABEL_WIDTH} ${trackWidth}px` };

  return (
    <div
      data-cal-scroll
      data-cal-timeline
      role="grid"
      aria-label={c.labels.views.timeline}
      aria-rowcount={rows.length + 1}
      className={cn("overflow-auto", c.classNames.timeline)}
      style={{ maxHeight: c.props.timeGridHeight ?? 640 }}
    >
      <div className="min-w-full" style={{ width: `calc(${LABEL_WIDTH} + ${trackWidth}px)` }}>
        <div role="row" className="sticky top-0 z-30 grid border-b border-slate-200 bg-white" style={template}>
          <div
            role="columnheader"
            className="sticky left-0 z-40 border-r border-slate-200 bg-white p-2 text-xs font-medium text-slate-500"
          >
            {c.labels.resource}
          </div>
          <div className="flex">
            {hours.map((h) => (
              <div
                key={h}
                role="columnheader"
                style={{ width: hourWidth }}
                className={cn(
                  "shrink-0 border-l border-slate-100 px-1 py-1.5 text-[11px] text-slate-400",
                  c.classNames.timeLabel,
                )}
              >
                {formatTime(new Date(2000, 0, 1, h), c.locale, c.hour12)}
              </div>
            ))}
          </div>
        </div>
        {rows.map((row, i) => (
          <ResourceRow
            key={row.id ?? "__unassigned"}
            index={i + 2}
            row={row}
            day={day}
            now={now}
            hours={hours}
            hourWidth={hourWidth}
            template={template}
            known={known}
          />
        ))}
        {rows.length === 0 && <div className="p-6 text-center text-sm text-slate-400">{c.labels.noEvents}</div>}
      </div>
    </div>
  );
}

interface RowProps {
  index: number;
  row: { id: string | undefined; title: string; subtitle?: string; color?: string };
  day: Date;
  now: Date;
  hours: number[];
  hourWidth: number;
  template: { gridTemplateColumns: string };
  known: Set<string>;
}

function ResourceRow({ index, row, day, now, hours, hourWidth, template, known }: RowProps) {
  const c = useCalendar();
  const startHour = c.props.dayStartHour ?? 0;
  const endHour = c.props.dayEndHour ?? 24;
  const slot = c.props.slotMinutes ?? 30;
  const dayEnd = addDays(day, 1);
  const trackWidth = hours.length * hourWidth;
  const px = (minutes: number) => ((minutes - startHour * 60) / 60) * hourWidth;
  const clampPx = (v: number) => Math.min(Math.max(v, 0), trackWidth);

  const mine = c.events.filter((e) => (row.id ? e.resourceId === row.id : !e.resourceId || !known.has(e.resourceId)));

  const positioned = layoutDay(mine, day).filter((p) => p.endMinutes > startHour * 60 && p.startMinutes < endHour * 60);

  // Overlapping events stack in lanes instead of sharing the row's width.
  const lanes = Math.max(1, ...positioned.map((p) => p.column + 1));
  const height = lanes * LANE_HEIGHT + ROW_PADDING;

  const onClick = (e: MouseEvent<HTMLElement>) => {
    if (c.consumeClick()) return;
    const raw = startHour * 60 + ((e.clientX - e.currentTarget.getBoundingClientRect().left) / hourWidth) * 60;
    const snapped = Math.min(Math.max(Math.floor(raw / slot) * slot, startHour * 60), endHour * 60 - slot);
    const start = setMinutesOfDay(day, snapped);

    c.selectSlot({ start, end: new Date(start.getTime() + 60 * 60_000), allDay: false, resourceId: row.id });
  };

  const closed = c.businessHours.length ? nonBusinessIntervals(c.businessHours, day, startHour * 60, endHour * 60) : [];
  const nowLeft = px(minutesIntoDay(now));
  const showNow = isSameDay(day, now) && nowLeft >= 0 && nowLeft <= trackWidth;

  const pv =
    c.preview &&
    c.preview.mode !== "resize" &&
    !c.preview.allDay &&
    c.preview.resourceId === row.id &&
    c.preview.start < dayEnd &&
    c.preview.end > day
      ? c.preview
      : null;

  const pvLeft = pv ? clampPx(px(pv.start < day ? 0 : minutesIntoDay(pv.start))) : 0;
  const pvRight = pv ? clampPx(px(pv.end >= dayEnd ? 24 * 60 : minutesIntoDay(pv.end))) : 0;
  const pvEvent: CalendarEvent | null = pv
    ? { ...(c.dragEvent ?? { id: "", title: "" }), start: pv.start, end: pv.end }
    : null;

  return (
    <div role="row" aria-rowindex={index} className="grid border-b border-slate-200" style={template}>
      <div
        role="rowheader"
        className={cn(
          "sticky left-0 z-20 flex items-center gap-2 border-r border-slate-200 bg-white p-2",
          c.classNames.resourceCell,
        )}
      >
        {row.color && <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: row.color }} />}
        <div className="min-w-0">
          <div className="truncate text-sm font-medium">{row.title}</div>
          {row.subtitle && <div className="truncate text-xs text-slate-500">{row.subtitle}</div>}
        </div>
      </div>
      <div
        role="gridcell"
        data-cal-target="time"
        data-cal-axis="x"
        data-hour-width={hourWidth}
        data-start-hour={startHour}
        data-date={toInputValue(day, true)}
        data-resource={row.id ?? ""}
        onPointerDown={(e) => c.begin({ type: "select" }, e)}
        onClick={onClick}
        style={{ height }}
        className={cn("relative", c.allowAdd && "cursor-pointer")}
      >
        {hours.map((h, i) => (
          <div
            key={h}
            style={{ left: i * hourWidth, width: hourWidth }}
            className={cn("pointer-events-none absolute inset-y-0 border-l border-slate-100", c.classNames.timeSlot)}
          />
        ))}
        {closed.map(([a, b]) => (
          <div
            key={a}
            aria-hidden
            data-non-business
            style={{ left: px(a), width: px(b) - px(a) }}
            className={cn("pointer-events-none absolute inset-y-0 bg-slate-100/70", c.classNames.nonBusinessHours)}
          />
        ))}
        {positioned.map((p) => {
          const left = clampPx(px(p.startMinutes));
          const right = clampPx(px(p.endMinutes));
          const startsHere = p.event.start >= day;
          const endsHere = eventUtils.effectiveEnd(p.event) <= dayEnd;

          return (
            <EventView
              key={p.event.id}
              event={p.event}
              view="timeline"
              compact
              showTime={right - left >= 100}
              handles={{ axis: "x", start: startsHere, end: endsHere }}
              style={{
                position: "absolute",
                left,
                width: Math.max(right - left, MIN_WIDTH_PX),
                top: ROW_PADDING / 2 + p.column * LANE_HEIGHT,
                height: LANE_HEIGHT - 4,
              }}
            />
          );
        })}
        {pv && pvEvent && (
          <div
            aria-hidden
            data-cal-preview
            style={{
              left: pvLeft,
              width: Math.max(pvRight - pvLeft, MIN_WIDTH_PX),
              backgroundColor: `color-mix(in srgb, ${c.colorOf(pvEvent)} 30%, transparent)`,
              borderColor: c.colorOf(pvEvent),
            }}
            className="pointer-events-none absolute inset-y-1 z-20 overflow-hidden rounded border-2 px-1.5 text-xs text-slate-800"
          >
            <div className="truncate text-[11px]">
              {pvEvent.title} {formatEventTime(pvEvent, c.locale, c.hour12)}
            </div>
          </div>
        )}
        {showNow && (
          <div
            aria-hidden
            style={{ left: nowLeft }}
            className={cn("pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-red-500", c.classNames.nowIndicator)}
          />
        )}
      </div>
    </div>
  );
}

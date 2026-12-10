import type { BarSegment, CalendarView } from "@fabianrguez/calendar-core";
import { useCalendar } from "./context";
import { EventView } from "./event-view";
import { cn } from "./utils";

export const BAR_HEIGHT = 20;
export const BAR_GAP = 2;
export const laneSpace = (lanes: number) => lanes * (BAR_HEIGHT + BAR_GAP);

/** Absolutely positioned layer drawing all-day / multi-day events as bars over a column grid. */
export function BarsLayer({
  segments,
  columns,
  left = "0px",
  top,
  view,
}: {
  segments: BarSegment[];
  columns: number;
  left?: string;
  top: number;
  view: CalendarView;
}) {
  const c = useCalendar();

  return (
    <div
      className="pointer-events-none absolute right-0 grid px-0.5"
      style={{
        left,
        top,
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
        gridAutoRows: BAR_HEIGHT,
        rowGap: BAR_GAP,
      }}
    >
      {segments.map((s) => (
        <div
          key={s.event.id}
          data-cal-bar
          className="min-w-0"
          // While interacting, let the pointer reach the cells underneath.
          style={{
            gridColumn: `${s.start + 1} / ${s.end + 2}`,
            gridRow: s.lane + 1,
            pointerEvents: c.interacting ? "none" : "auto",
          }}
        >
          <EventView
            event={s.event}
            view={view}
            showTime={false}
            handles={{ axis: "x", start: !s.continuesBefore, end: !s.continuesAfter }}
            className={cn(
              "h-full truncate",
              s.continuesBefore && "rounded-l-none border-l-0",
              s.continuesAfter && "rounded-r-none",
            )}
          />
        </div>
      ))}
    </div>
  );
}

import type { CalendarEvent, CalendarView } from "@fabianrguez/calendar-core";
import type { CSSProperties, KeyboardEvent } from "react";
import { useCalendar } from "./context";
import { formatEventTime } from "./format";
import { cn } from "./utils";

interface Props {
  event: CalendarEvent;
  view: CalendarView;
  className?: string;
  style?: CSSProperties;
  /** Resize handles: `y` = top/bottom edges (timed blocks), `x` = left/right edges (bars). */
  handles?: { axis: "x" | "y"; start?: boolean; end?: boolean };
  /** Show the time range under the title. */
  showTime?: boolean;
  /** Not movable from here (agenda). */
  noDrag?: boolean;
  /** Block too short for two lines: title and time share one line. */
  compact?: boolean;
}

/** Interactive event wrapper: click, keyboard, move and resize. `renderEvent` replaces its content only. */
export function EventView({
  event,
  view,
  className,
  style,
  handles,
  showTime = true,
  noDrag = false,
  compact = false,
}: Props) {
  const c = useCalendar();
  const isDragging = c.draggingId === event.id;
  const movable = !c.disableDrag && !noDrag;
  const color = c.colorOf(event);
  const timeLabel = formatEventTime(event, c.locale, c.hour12);

  const activate = (el: HTMLElement) => c.clickEvent(event, el);

  const onKeyDown = (e: KeyboardEvent<HTMLElement>) => {
    if (e.altKey && !noDrag && e.key.startsWith("Arrow")) {
      e.preventDefault();
      e.stopPropagation();
      c.nudgeEvent(event, e.key as "ArrowLeft", e.shiftKey);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      activate(e.currentTarget);
    } else if ((e.key === "Delete" || e.key === "Backspace") && c.allowRemove) {
      e.preventDefault();
      c.removeEvent(event, "this");
    }
  };

  const handle = (edge: "start" | "end") => {
    const vertical = handles!.axis === "y";

    return (
      <div
        data-resize-handle={edge}
        onPointerDown={(e) => {
          e.stopPropagation();
          c.begin({ type: "resize", event, edge }, e);
        }}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          "absolute z-10",
          vertical
            ? "inset-x-0 h-2 cursor-ns-resize pointer-coarse:h-4 pointer-coarse:touch-none"
            : "inset-y-0 w-2 cursor-ew-resize pointer-coarse:w-4 pointer-coarse:touch-none",
          vertical ? (edge === "start" ? "top-0" : "bottom-0") : edge === "start" ? "left-0" : "right-0",
        )}
      />
    );
  };

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={c.labels.eventLabel(event.title)}
      data-event-id={event.id}
      data-dragging={isDragging || undefined}
      data-all-day={event.allDay || undefined}
      onClick={(e) => {
        e.stopPropagation();
        if (!c.consumeClick()) activate(e.currentTarget);
      }}
      onKeyDown={onKeyDown}
      onPointerDown={(e) => {
        e.stopPropagation();
        if (movable) c.begin({ type: "move", event, grabDays: 0, grabMinutes: 0 }, e);
      }}
      style={
        {
          "--event-color": color,
          borderLeftColor: color,
          backgroundColor: `color-mix(in srgb, ${color} 18%, var(--calendar-surface, white))`,
          ...style,
        } as CSSProperties
      }
      className={cn(
        "cal-event group relative select-none overflow-hidden rounded border-l-4 px-1.5 text-left text-xs text-slate-800 outline-none [-webkit-touch-callout:none]",
        "transition-[opacity,box-shadow] duration-150 hover:shadow-md focus-visible:ring-2 focus-visible:ring-[color:var(--cal-accent-ring,#3b82f6)] data-[dragging]:opacity-40",
        compact ? "py-px" : "py-0.5",
        movable ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
        className,
        c.classNames.event,
      )}
    >
      {c.props.renderEvent ? (
        c.props.renderEvent({
          event,
          view,
          isDragging,
          timeLabel,
          classNames: c.classNames,
          actions: {
            update: (patch, scope) => c.updateEvent(event, patch, scope),
            remove: (scope) => c.removeEvent(event, scope),
          },
        })
      ) : compact ? (
        <div className="flex items-baseline gap-1 whitespace-nowrap leading-tight">
          <span className={cn("min-w-0 truncate font-medium", c.classNames.eventTitle)}>{event.title}</span>
          {showTime && timeLabel && (
            <span className={cn("shrink-0 text-[10px] text-slate-500", "max-sm:hidden", c.classNames.eventTime)}>
              {timeLabel}
            </span>
          )}
        </div>
      ) : (
        <>
          <div className={cn("truncate font-medium", c.classNames.eventTitle)}>{event.title}</div>
          {showTime && timeLabel && (
            <div className={cn("truncate text-[11px] text-slate-500", c.classNames.eventTime)}>{timeLabel}</div>
          )}
        </>
      )}
      {handles && !c.disableResize && (
        <>
          {handles.start && handle("start")}
          {handles.end && handle("end")}
        </>
      )}
    </div>
  );
}

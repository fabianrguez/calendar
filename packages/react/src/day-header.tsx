import type { CalendarView } from "@fabianrguez/calendar-core";
import { isSameDay } from "@fabianrguez/calendar-core";
import { useCalendar } from "./context";
import { formatDate } from "./format";
import { cn } from "./utils";

export function DayHeader({ date, view }: { date: Date; view: CalendarView }) {
  const c = useCalendar();
  const isToday = isSameDay(date, new Date());

  if (c.props.renderDayHeader) return <>{c.props.renderDayHeader({ date, view, isToday, classNames: c.classNames })}</>;

  return (
    <div
      data-today={isToday || undefined}
      className={cn("flex flex-col items-center py-1 text-xs text-slate-500", c.classNames.dayHeader)}
    >
      <span className="uppercase">{formatDate(date, { weekday: "short" }, c.locale)}</span>
      <span
        className={cn(
          "flex size-7 items-center justify-center rounded-full text-sm font-semibold text-slate-800",
          isToday && "bg-[color:var(--cal-accent,#2563eb)] text-white",
        )}
      >
        {date.getDate()}
      </span>
    </div>
  );
}

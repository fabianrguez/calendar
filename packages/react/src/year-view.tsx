import { addDays, eventUtils, getMonthGrid, isSameDay, isSameMonth, startOfDay } from "@fabianrguez/calendar-core";
import { useCalendar } from "./context";
import { formatDate } from "./format";
import { cn, toInputValue } from "./utils";

/** Twelve mini months with a dot on days that have events. Click a day to open it, a month name to open the month. */
export function YearView() {
  const c = useCalendar();
  const year = c.date.getFullYear();
  const dayView = c.views.includes("day") ? "day" : c.views.includes("month") ? "month" : null;

  return (
    <div
      className={cn("grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4", c.classNames.yearGrid)}
    >
      {Array.from({ length: 12 }, (_, m) => {
        const first = new Date(year, m, 1);
        const weeks = getMonthGrid(first, c.weekStartsOn);
        const visible = (d: Date) => !c.hiddenDays.includes(d.getDay() as never);
        const cols = weeks[0].filter(visible);

        return (
          <section key={m} aria-label={formatDate(first, { month: "long", year: "numeric" }, c.locale)}>
            <button
              type="button"
              disabled={!c.views.includes("month")}
              onClick={() => {
                c.setDate(first);
                c.setView("month");
              }}
              className="mb-1 text-sm font-semibold capitalize enabled:hover:underline"
            >
              {formatDate(first, { month: "long" }, c.locale)}
            </button>
            <div
              role="group"
              aria-label={formatDate(first, { month: "long", year: "numeric" }, c.locale)}
              className="grid text-center text-xs"
              style={{ gridTemplateColumns: `repeat(${cols.length}, minmax(0, 1fr))` }}
            >
              {cols.map((d) => (
                <div key={d.getDay()} className="py-0.5 text-[10px] uppercase text-slate-400">
                  {formatDate(d, { weekday: "narrow" }, c.locale)}
                </div>
              ))}
              {weeks
                .flat()
                .filter(visible)
                .map((d) => {
                  const inMonth = isSameMonth(d, first);

                  if (!inMonth) return <div key={d.getTime()} />;

                  const count = eventUtils.eventsInRange(c.events, {
                    start: startOfDay(d),
                    end: addDays(startOfDay(d), 1),
                  }).length;

                  const has = count > 0;
                  const today = isSameDay(d, new Date());

                  return (
                    <button
                      key={d.getTime()}
                      type="button"
                      data-date={toInputValue(d, true)}
                      data-today={today || undefined}
                      data-has-events={has || undefined}
                      data-count={count}
                      disabled={!dayView}
                      aria-label={formatDate(d, { dateStyle: "full" }, c.locale)}
                      onClick={() => {
                        c.setDate(d);
                        if (dayView) c.setView(dayView);
                      }}
                      className={cn(
                        "relative mx-auto flex size-7 items-center justify-center rounded-full enabled:hover:bg-slate-100",
                        today &&
                          "bg-[color:var(--cal-accent,#2563eb)] text-white enabled:hover:bg-[color:var(--cal-accent-hover,#1d4ed8)]",
                        c.classNames.yearDay,
                      )}
                    >
                      {d.getDate()}
                      {has && (
                        <span
                          aria-hidden
                          className={cn(
                            "absolute bottom-0.5 size-1 rounded-full",
                            today ? "bg-white" : "bg-[color:var(--cal-accent-ring,#3b82f6)]",
                          )}
                        />
                      )}
                    </button>
                  );
                })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

import { eachDay, eventUtils, getVisibleRange, isSameDay } from "@fabianrguez/calendar-core";
import { useCalendar } from "./context";
import { EventView } from "./event-view";
import { formatDate } from "./format";
import { cn } from "./utils";

export function AgendaView() {
  const c = useCalendar();
  const days = c.props.agendaDays ?? 30;
  const range = getVisibleRange("agenda", c.date, c.weekStartsOn, days);

  const groups = eachDay(range.start, days)
    .map((day) => ({ day, events: eventUtils.eventsOnDay(c.events, day) }))
    .filter((g) => g.events.length > 0);

  if (!groups.length) {
    return (
      <div className={cn("p-8 text-center text-sm text-slate-400", c.classNames.agendaEmpty)}>
        {c.props.renderEmpty ? c.props.renderEmpty() : c.labels.noEvents}
      </div>
    );
  }

  return (
    <div className={cn("divide-y divide-slate-200", c.classNames.agenda)}>
      {groups.map(({ day, events }) => (
        <section
          key={day.getTime()}
          data-today={isSameDay(day, new Date()) || undefined}
          className={cn("flex gap-4 p-3", c.classNames.agendaDay)}
        >
          <h3 className="w-36 shrink-0 text-sm font-semibold capitalize text-slate-700">
            {formatDate(day, { weekday: "long", day: "numeric", month: "short" }, c.locale)}
          </h3>
          <div className="flex flex-1 flex-col gap-1">
            {events.map((e) => (
              <EventView key={e.id} event={e} view="agenda" noDrag className="py-1 text-sm" />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

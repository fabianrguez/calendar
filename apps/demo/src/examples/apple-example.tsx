import { Calendar, type CalendarEvent, type ToolbarRenderContext } from "@fabianrguez/calendar-react";
import { groupedEvents, type Lang, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const APPLE: Record<string, string> = { work: "#0a84ff", personal: "#34c759", family: "#ff3b30", sport: "#ff9500" };
const events = (lang: Lang): CalendarEvent[] =>
  groupedEvents(lang).map((e) => ({ ...e, color: APPLE[String(e.data?.calendar)] }));

function Toolbar({ date, views, view, viewLabel, labels, setView, prev, next, today }: ToolbarRenderContext) {
  const lang = useLang();
  const month = date.toLocaleDateString(localeFor(lang), { month: "long" });
  const btn = "rounded-md px-2.5 py-1 text-sm text-neutral-700 hover:bg-neutral-200/70 active:bg-neutral-300/70";

  return (
    <div className="flex items-center justify-between gap-3 px-4 py-3">
      <h2 className="text-2xl capitalize text-neutral-900">
        <b className="font-bold">{month}</b> <span className="font-light text-neutral-400">{date.getFullYear()}</span>
      </h2>
      <div className="flex items-center gap-3">
        <div role="group" className="flex rounded-lg bg-neutral-200/70 p-0.5">
          {views.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={v === view}
              onClick={() => setView(v)}
              className={`rounded-md px-3 py-0.5 text-[13px] transition ${v === view ? "bg-white font-medium text-neutral-900 shadow-sm" : "text-neutral-600"}`}
            >
              {viewLabel(v)}
            </button>
          ))}
        </div>
        <div className="flex items-center rounded-lg bg-neutral-200/70 p-0.5">
          <button type="button" aria-label={labels.previous} onClick={prev} className={btn}>
            ‹
          </button>
          <button type="button" onClick={today} className={btn}>
            {labels.today}
          </button>
          <button type="button" aria-label={labels.next} onClick={next} className={btn}>
            ›
          </button>
        </div>
      </div>
    </div>
  );
}

/** Look inspired by Apple's Calendar: tinted events, red "today" marker, segmented controls. */
export function AppleExample() {
  const lang = useLang();

  return (
    <div className="rounded-2xl bg-neutral-100 p-6 font-[-apple-system,BlinkMacSystemFont,'SF_Pro_Text','Helvetica_Neue',sans-serif]">
      <Calendar
        labels={labelsFor(lang)}
        locale={localeFor(lang)}
        weekStartsOn={1}
        defaultView="week"
        defaultEvents={events(lang)}
        views={["day", "week", "month"]}
        hour12={false}
        scrollToHour={8}
        editable
        renderToolbar={(ctx) => <Toolbar {...ctx} />}
        renderDayHeader={({ date, isToday }) => (
          <div className="flex flex-col items-center gap-0.5 py-2">
            <span className="text-[11px] uppercase tracking-wide text-neutral-400">
              {date.toLocaleDateString(localeFor(lang), { weekday: "short" })}
            </span>
            <span
              className={`grid size-8 place-items-center rounded-full text-xl font-light ${isToday ? "bg-[#ff3b30] text-white" : "text-neutral-900"}`}
            >
              {date.getDate()}
            </span>
          </div>
        )}
        classNames={{
          calendar: "!rounded-xl !border-neutral-200 shadow-xl",
          weekdayHeader: "!border-neutral-200/70 !px-2 !text-right !font-normal !normal-case !text-neutral-400",
          dayCell: "!border-neutral-200/70",
          dayNumber:
            "!self-end !h-5 !w-auto !min-w-5 !px-1 !text-[13px] data-[today]:!bg-[#ff3b30] data-[today]:!text-white",
          timeLabel: "!text-[10px] !text-neutral-400",
          timeSlot: "!border-neutral-200/70",
          nowIndicator: "!bg-[#ff3b30]",
          event:
            "!rounded-[5px] !border-l-[3px] !bg-[color-mix(in_srgb,var(--event-color)_16%,white)] !text-[color-mix(in_srgb,var(--event-color)_65%,black)]",
          eventTime: "!text-inherit opacity-70",
          moreLink: "!text-neutral-500",
          form: "!rounded-2xl",
          button: "!rounded-lg",
        }}
      />
    </div>
  );
}

import { Calendar, type ToolbarRenderContext } from "@fabianrguez/calendar-react";
import { groupedEvents, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

function Toolbar({ title, prev, next, today, view, views, viewLabel, setView, labels }: ToolbarRenderContext) {
  return (
    <div className="flex items-center gap-2 px-3 py-2 text-[13px]">
      <h3 className="mr-2 text-base font-semibold capitalize tracking-tight">{title}</h3>
      <button
        type="button"
        onClick={prev}
        aria-label={labels.previous}
        className="rounded px-1.5 py-0.5 text-neutral-500 hover:bg-neutral-100"
      >
        ‹
      </button>
      <button type="button" onClick={today} className="rounded px-1.5 py-0.5 text-neutral-600 hover:bg-neutral-100">
        {labels.today}
      </button>
      <button
        type="button"
        onClick={next}
        aria-label={labels.next}
        className="rounded px-1.5 py-0.5 text-neutral-500 hover:bg-neutral-100"
      >
        ›
      </button>
      <div className="ml-auto flex gap-0.5">
        {views.map((v) => (
          <button
            type="button"
            key={v}
            aria-pressed={v === view}
            onClick={() => setView(v)}
            className={`rounded px-2 py-0.5 ${v === view ? "bg-neutral-100 font-medium text-neutral-900" : "text-neutral-500 hover:bg-neutral-50"}`}
          >
            {viewLabel(v)}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Notion / Linear look: monochrome, hairline borders, tiny pill events and a compact toolbar. */
export function NotionExample() {
  const lang = useLang();

  return (
    <div className="mx-auto max-w-5xl">
      <Calendar
        labels={labelsFor(lang)}
        locale={localeFor(lang)}
        weekStartsOn={1}
        hour12={false}
        defaultEvents={groupedEvents(lang)}
        defaultView="week"
        views={["month", "week", "day"]}
        editable
        renderToolbar={(c) => <Toolbar {...c} />}
        classNames={{
          calendar: "!rounded-lg !border-neutral-200 font-[450] text-neutral-800 shadow-none",
          dayCell: "!border-neutral-100",
          weekdayHeader: "!border-neutral-100 !normal-case !text-neutral-400",
          dayHeader: "!text-neutral-400",
          event: "!rounded-[5px] !border-l-2 !text-[12px]",
          eventTime: "!text-neutral-400",
          nowIndicator: "!bg-neutral-900",
        }}
      />
    </div>
  );
}

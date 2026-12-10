import { Calendar, type ToolbarRenderContext } from "@fabianrguez/calendar-react";
import { groupedEvents, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const btn =
  "border-2 border-black bg-white px-2 py-0.5 text-xs font-bold uppercase shadow-[2px_2px_0_0_#000] active:translate-x-[2px] active:translate-y-[2px] active:shadow-none";

function Toolbar({ title, prev, next, today, view, views, viewLabel, setView, labels }: ToolbarRenderContext) {
  return (
    <div className="flex flex-wrap items-center gap-2 border-b-2 border-black bg-yellow-300 p-2">
      <button type="button" onClick={prev} aria-label={labels.previous} className={btn}>
        ◀
      </button>
      <button type="button" onClick={today} className={btn}>
        {labels.today}
      </button>
      <button type="button" onClick={next} aria-label={labels.next} className={btn}>
        ▶
      </button>
      <h3 className="mx-2 font-mono text-lg font-black uppercase">{title}</h3>
      <div className="ml-auto flex gap-1">
        {views.map((v) => (
          <button
            type="button"
            key={v}
            aria-pressed={v === view}
            onClick={() => setView(v)}
            className={`${btn} ${v === view ? "!bg-pink-400" : ""}`}
          >
            {viewLabel(v)}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Neobrutalist / retro look: thick black borders, hard shadows, flat saturated colors, monospace type. */
export function RetroExample() {
  const lang = useLang();

  return (
    <Calendar
      labels={labelsFor(lang)}
      locale={localeFor(lang)}
      weekStartsOn={1}
      hour12={false}
      defaultEvents={groupedEvents(lang)}
      views={["month", "week", "agenda"]}
      editable
      renderToolbar={(c) => <Toolbar {...c} />}
      classNames={{
        calendar: "!rounded-none !border-2 !border-black bg-[#fffbeb] font-mono shadow-[6px_6px_0_0_#000]",
        weekdayHeader: "!border-black !bg-cyan-300 !font-black",
        dayCell: "!border-black",
        dayHeader: "!font-black",
        event: "!rounded-none !border-2 !border-black !bg-[var(--event-color)] !text-white shadow-[2px_2px_0_0_#000]",
        eventTime: "!text-white/80",
        nowIndicator: "!h-1 !bg-pink-500",
      }}
    />
  );
}

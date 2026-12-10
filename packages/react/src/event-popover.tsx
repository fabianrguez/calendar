import type { EventPopoverRenderContext } from "./types";
import { cn } from "./utils";

/** Default content of the event popover. Replace it with `renderEventPopover`. */
export function EventPopoverContent({
  event,
  color,
  timeLabel,
  edit,
  remove,
  close,
  labels,
  classNames,
}: EventPopoverRenderContext & { locale?: string }) {
  const date = event.allDay
    ? `${event.start.toLocaleDateString(undefined, { dateStyle: "full" })}`
    : event.start.toLocaleDateString(undefined, { dateStyle: "full" });

  const btn = "rounded-[var(--cal-radius,0.375rem)] border border-slate-300 px-2.5 py-1 text-xs hover:bg-slate-100";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start gap-2">
        <span className="mt-1 size-3 shrink-0 rounded-sm" style={{ background: color }} />
        <div className="min-w-0 flex-1">
          <div className="font-semibold">{event.title}</div>
          <div className="text-xs text-slate-500">
            {date}
            {timeLabel && ` · ${timeLabel}`}
          </div>
        </div>
        <button
          type="button"
          aria-label={labels.close}
          onClick={close}
          className="-mt-1 rounded px-1 text-lg leading-none text-slate-400 hover:bg-slate-100"
        >
          ×
        </button>
      </div>
      {event.description && <p className="whitespace-pre-wrap text-xs text-slate-600">{event.description}</p>}
      {(edit || remove) && (
        <div className="flex justify-end gap-1">
          {remove && (
            <button type="button" onClick={remove} className={cn(btn, "text-red-600", classNames.button)}>
              {labels.remove}
            </button>
          )}
          {edit && (
            <button type="button" onClick={edit} className={cn(btn, classNames.button)}>
              {labels.editEvent}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

import type { CalendarEvent } from "@fabianrguez/calendar-core";
import { useEffect, useRef } from "react";
import type { ResolvedCalendarProps } from "../types";

declare const process: { env?: { NODE_ENV?: string } } | undefined;

const isProd = () => typeof process !== "undefined" && process.env?.NODE_ENV === "production";
const warned = new Set<string>();

function warn(message: string) {
  if (warned.has(message)) return;
  warned.add(message);
  console.warn(`[calendar] ${message}`);
}

/** First problem found in a list of events, or `null` when it looks fine. */
export function findEventProblem(events: CalendarEvent[], source: string): string | null {
  const ids = new Set<string>();

  for (const e of events) {
    const label = `${source}: event ${JSON.stringify(e?.id ?? e?.title ?? "?")}`;

    if (!(e?.start instanceof Date) || !(e?.end instanceof Date)) {
      return `${label} needs \`start\` and \`end\` to be Date objects (got ${typeof e?.start}). If you load JSON, use \`parseEvents\`.`;
    }

    if (Number.isNaN(e.start.getTime()) || Number.isNaN(e.end.getTime())) return `${label} has an invalid date.`;
    if (e.end < e.start) return `${label} ends before it starts.`;
    if (ids.has(e.id)) return `${source}: duplicated event id ${JSON.stringify(e.id)}; ids must be unique.`;
    ids.add(e.id);
  }

  return null;
}

/** Development-only hints for the most common setup mistakes. Each message is logged once. */
export function useDevWarnings(props: ResolvedCalendarProps) {
  const { events, defaultEvents } = props;

  useEffect(() => {
    if (isProd()) return;
    const problem =
      (events && findEventProblem(events, "events")) ||
      (defaultEvents && findEventProblem(defaultEvents, "defaultEvents"));

    if (problem) warn(problem);
  }, [events, defaultEvents]);

  // Inline arrays get a new identity every render, so compare what they contain.
  const signature = (list?: CalendarEvent[]) =>
    list?.map((e) => `${e.id}|${e.start?.getTime()}|${e.end?.getTime()}`).join();
  const initial = useRef(signature(props.defaultEvents));

  useEffect(() => {
    if (isProd()) return;

    if (initial.current !== undefined && signature(props.defaultEvents) !== initial.current) {
      warn(
        "`defaultEvents` changed after the first render and is ignored. Use `events` + `onChange` (controlled) or a `key` to remount.",
      );
    }
  });

  useEffect(() => {
    if (isProd()) return;

    if (props.events && !props.onChange && (props.allowAdd || props.allowEdit || props.allowRemove)) {
      warn("`events` is controlled but there is no `onChange`: edits will not be saved. Pass `onChange={setEvents}`.");
    }

    if (props.events && (props.defaultEvents || props.storage)) {
      warn("`defaultEvents` and `storage` are ignored when `events` is set (controlled mode).");
    }

    if (props.views?.includes("timeline") && !props.resources?.length) {
      warn('The "timeline" view needs `resources`; its rows come from them.');
    }

    if ((props.dayStartHour ?? 0) >= (props.dayEndHour ?? 24)) {
      warn("`dayStartHour` must be lower than `dayEndHour`.");
    }

    if (props.views && props.views.length === 0) warn("`views` is empty: the calendar needs at least one view.");
  });
}

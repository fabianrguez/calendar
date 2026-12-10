import { Calendar } from "@fabianrguez/calendar-react";
import { useMemo } from "react";
import { at, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const copy = {
  es: {
    habits: ["Leer", "Correr", "Meditar"],
    hint: "Más verde = más hábitos completados ese día. Haz clic en un mes para ver el detalle.",
  },
  en: {
    habits: ["Read", "Run", "Meditate"],
    hint: "Greener = more habits completed that day. Click a month to see the details.",
  },
};

// Deterministic pseudo-random habit log for the last ~300 days.
const habitLog = (names: string[]) =>
  Array.from({ length: 300 }, (_, i) => -i).flatMap((off) =>
    Array.from({ length: (Math.abs(off * 7919) % 5) % 4 }, (_, k) => ({
      id: `h${off}-${k}`,
      title: names[k % 3],
      start: at(off, 7 + k),
      end: at(off, 8 + k),
      color: "#16a34a",
    })),
  );

/** Habit tracker: the year view as a GitHub-style heatmap, intensity driven by `data-count`. */
export function HeatmapExample() {
  const lang = useLang();
  const t = copy[lang];
  const habits = useMemo(() => habitLog(t.habits), [t]);
  const levels =
    'data-[count="1"]:!bg-green-200 data-[count="2"]:!bg-green-400 data-[count="3"]:!bg-green-600 data-[count="3"]:!text-white ' +
    'data-[count="4"]:!bg-green-800 data-[count="4"]:!text-white data-[count="5"]:!bg-green-800 data-[count="5"]:!text-white';

  return (
    <div className="mx-auto max-w-5xl">
      <Calendar
        labels={labelsFor(lang)}
        locale={localeFor(lang)}
        weekStartsOn={1}
        defaultView="year"
        views={["year", "month"]}
        events={habits}
        draggable={false}
        classNames={{
          yearDay: `!size-6 !rounded-[4px] bg-slate-100 text-[10px] text-slate-500 [&>span]:hidden ${levels}`,
        }}
      />
      <p className="mt-2 text-xs text-slate-500">{t.hint}</p>
    </div>
  );
}

import { Calendar } from "@fabianrguez/calendar-react";
import { useState } from "react";
import { initialEvents, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const copy = {
  es: {
    weekends: "Mostrar fines de semana",
    constrain: "Solo dentro del horario laboral",
    dayCount: "Días de la vista «Días»",
    help: "Lunes a jueves 9–18 con parada de 14 a 15; viernes 9–14. Arrastra un evento fuera de horario o usa Alt + flechas (Alt + Shift para redimensionar).",
  },
  en: {
    weekends: "Show weekends",
    constrain: "Only within business hours",
    dayCount: "Days in the “Days” view",
    help: "Monday to Thursday 9–18 with a break from 14 to 15; Friday 9–14. Drag an event outside business hours or use Alt + arrows (Alt + Shift to resize).",
  },
};

/** Business hours, hidden weekends, week numbers, year / N-days views, popovers and keyboard moves. */
export function BusinessHoursExample() {
  const lang = useLang();
  const t = copy[lang];
  const [events] = useState(() => initialEvents(lang));
  const [weekends, setWeekends] = useState(false);
  const [constrain, setConstrain] = useState(true);
  const [dayCount, setDayCount] = useState(3);
  const check = "flex items-center gap-1.5 text-sm text-slate-600";

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-4">
        <label className={check}>
          <input type="checkbox" checked={weekends} onChange={(e) => setWeekends(e.target.checked)} /> {t.weekends}
        </label>
        <label className={check}>
          <input type="checkbox" checked={constrain} onChange={(e) => setConstrain(e.target.checked)} /> {t.constrain}
        </label>
        <label className={check}>
          {t.dayCount}
          <select
            value={dayCount}
            onChange={(e) => setDayCount(+e.target.value)}
            className="rounded border border-slate-300 px-1"
          >
            {[2, 3, 4, 5, 7].map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>
      <p className="text-xs text-slate-500">{t.help}</p>
      <Calendar
        labels={labelsFor(lang)}
        locale={localeFor(lang)}
        weekStartsOn={1}
        defaultEvents={events}
        defaultView="week"
        views={["month", "week", "days", "day", "year", "agenda"]}
        dayCount={dayCount}
        weekends={weekends}
        weekNumbers
        hour12={false}
        dayStartHour={6}
        dayEndHour={22}
        businessHours={[
          { daysOfWeek: [1, 2, 3, 4], startTime: "09:00", endTime: "14:00" },
          { daysOfWeek: [1, 2, 3, 4], startTime: "15:00", endTime: "18:00" },
          { daysOfWeek: [5], startTime: "09:00", endTime: "14:00" },
        ]}
        constrainToBusinessHours={constrain}
        popover
        editable
      />
    </div>
  );
}

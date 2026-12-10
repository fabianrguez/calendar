import { Calendar } from "@fabianrguez/calendar-react";
import { useState } from "react";
import { initialEvents, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const copy = {
  es: { dark: "Ver en modo oscuro", light: "Ver en modo claro" },
  en: { dark: "Switch to dark mode", light: "Switch to light mode" },
};

const shadcnClassNames = {
  calendar: "rounded-xl border shadow-sm",
  button: "rounded-md shadow-xs font-medium",
  event: "rounded-md",
  dayCell: "text-sm",
};

export function ShadcnExample() {
  const lang = useLang();
  const t = copy[lang];
  const [dark, setDark] = useState(false);
  const [events, setEvents] = useState(() => initialEvents(lang));

  return (
    <div className={`shadcn ${dark ? "dark" : ""} rounded-xl p-4 ${dark ? "bg-[oklch(0.141_0.005_286)]" : "bg-white"}`}>
      <button
        type="button"
        aria-pressed={dark}
        onClick={() => setDark((d) => !d)}
        className={`mb-3 rounded-md border px-3 py-1.5 text-sm font-medium shadow-xs ${dark ? "border-zinc-700 bg-zinc-900 text-zinc-50 hover:bg-zinc-800" : "border-zinc-200 bg-white text-zinc-900 hover:bg-zinc-100"}`}
      >
        {dark ? t.light : t.dark}
      </button>
      <Calendar
        labels={labelsFor(lang)}
        locale={localeFor(lang)}
        weekStartsOn={1}
        events={events}
        onChange={setEvents}
        classNames={shadcnClassNames}
        editable
      />
    </div>
  );
}

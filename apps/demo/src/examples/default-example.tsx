import { parseICS, toICS } from "@fabianrguez/calendar-core";
import { Calendar } from "@fabianrguez/calendar-react";
import { useState } from "react";
import { initialEvents, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const copy = {
  es: { export: "Exportar .ics", import: "Importar .ics" },
  en: { export: "Export .ics", import: "Import .ics" },
};

export function DefaultExample() {
  const lang = useLang();
  const t = copy[lang];
  const [events, setEvents] = useState(() => initialEvents(lang));

  const exportIcs = () => {
    const url = URL.createObjectURL(new Blob([toICS(events)], { type: "text/calendar" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: "calendar.ics" });

    a.click();
    URL.revokeObjectURL(url);
  };

  const importIcs = async (file?: File) => {
    if (!file) return;

    const imported = parseICS(await file.text());

    setEvents((prev) => [...prev, ...imported]);
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2 text-sm">
        <button type="button" className="rounded-md border px-3 py-1.5 hover:bg-zinc-100" onClick={exportIcs}>
          {t.export}
        </button>
        <label className="cursor-pointer rounded-md border px-3 py-1.5 hover:bg-zinc-100">
          {t.import}
          <input
            type="file"
            accept=".ics,text/calendar"
            className="hidden"
            onChange={(e) => {
              importIcs(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      <Calendar
        labels={labelsFor(lang)}
        locale={localeFor(lang)}
        weekStartsOn={1}
        events={events}
        onChange={setEvents}
        undoRedo
        printable
        editable
      />
    </div>
  );
}

import { Calendar, type CalendarApi, type CalendarEvent } from "@fabianrguez/calendar-react";
import { useRef, useState } from "react";
import { labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const at = (h: number, m = 0) => {
  const d = new Date();

  d.setHours(h, m, 0, 0);

  return d;
};

const copy = {
  es: {
    rooms: ["Sala Atlántico", "Sala Cantábrico", "Sala Mediterráneo", "Cabina de llamadas"],
    capacity: ["12 personas", "6 personas", "20 personas", "1 persona"],
    calendars: ["Equipo", "Clientes", "Formación"],
    events: {
      demo: "Demo con cliente",
      workshop: "Taller de React",
      call: "Llamada",
      planning: "Planificación",
      training: "Formación interna",
    },
    help: "Arrastra un evento a otra sala, redimensiónalo o selecciona un hueco en una fila. Con el teclado: Alt + ←/→ lo mueve en el tiempo y Alt + ↑/↓ de sala. Ctrl/Cmd + Z deshace. En móvil cambia a la agenda y puedes deslizar para cambiar de día.",
  },
  en: {
    rooms: ["Atlantic Room", "Cantabrian Room", "Mediterranean Room", "Call booth"],
    capacity: ["12 people", "6 people", "20 people", "1 person"],
    calendars: ["Team", "Clients", "Training"],
    events: {
      demo: "Client demo",
      workshop: "React workshop",
      call: "Call",
      planning: "Planning",
      training: "Internal training",
    },
    help: "Drag an event to another room, resize it, or select a gap in a row. With the keyboard: Alt + ←/→ moves it in time and Alt + ↑/↓ between rooms. Ctrl/Cmd + Z undoes. On mobile it switches to the agenda and you can swipe to change day.",
  },
};

const buildResources = (t: (typeof copy)["es"]) => [
  { id: "sala-1", title: t.rooms[0], subtitle: t.capacity[0], color: "#2563eb" },
  { id: "sala-2", title: t.rooms[1], subtitle: t.capacity[1], color: "#0d9488" },
  { id: "sala-3", title: t.rooms[2], subtitle: t.capacity[2], color: "#9333ea" },
  { id: "sala-4", title: t.rooms[3], subtitle: t.capacity[3], color: "#ea580c" },
];

const buildCalendars = (t: (typeof copy)["es"]) => [
  { id: "equipo", label: t.calendars[0], color: "#2563eb" },
  { id: "clientes", label: t.calendars[1], color: "#dc2626" },
  { id: "formacion", label: t.calendars[2], color: "#16a34a" },
];

const buildSeed = (t: (typeof copy)["es"]): CalendarEvent[] => [
  { id: "1", title: "Daily", start: at(9), end: at(9, 30), calendarId: "equipo", resourceId: "sala-1" },
  { id: "2", title: t.events.demo, start: at(10), end: at(12), calendarId: "clientes", resourceId: "sala-3" },
  { id: "3", title: t.events.workshop, start: at(9, 30), end: at(13), calendarId: "formacion", resourceId: "sala-2" },
  { id: "4", title: t.events.call, start: at(11), end: at(11, 45), calendarId: "clientes", resourceId: "sala-4" },
  { id: "5", title: t.events.planning, start: at(10, 30), end: at(11, 30), calendarId: "equipo", resourceId: "sala-1" },
  { id: "6", title: "Retro", start: at(16), end: at(17), calendarId: "equipo", resourceId: "sala-1" },
  { id: "7", title: t.events.training, start: at(15), end: at(18), calendarId: "formacion", resourceId: "sala-3" },
];

/** Resource timeline (rooms), calendar layers, undo / redo and print. Drag between rows, resize, Ctrl+Z. */
export function ResourcesExample() {
  const lang = useLang();
  const t = copy[lang];
  const api = useRef<CalendarApi>(null);
  const [seed] = useState(() => buildSeed(t));
  const [resources] = useState(() => buildResources(t));
  const [calendars] = useState(() => buildCalendars(t));

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-slate-500">{t.help}</p>
      <Calendar
        apiRef={api}
        labels={labelsFor(lang)}
        locale={localeFor(lang)}
        weekStartsOn={1}
        defaultEvents={seed}
        resources={resources}
        calendars={calendars}
        defaultView="timeline"
        dayStartHour={8}
        dayEndHour={20}
        businessHours
        undoRedo
        printable
        mobileView="agenda"
        popover
        editable
      />
    </div>
  );
}

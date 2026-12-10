import type { CalendarEvent, Labels } from "@fabianrguez/calendar-react";

export type Lang = "es" | "en";

/** Spanish labels; English is the library default, so `en` needs none. */
export const es: Partial<Labels> = {
  today: "Hoy",
  previous: "Anterior",
  next: "Siguiente",
  views: {
    month: "Mes",
    week: "Semana",
    day: "Día",
    agenda: "Agenda",
    year: "Año",
    days: "Días",
    timeline: "Cronograma",
  },
  allDay: "Todo el día",
  undo: "Deshacer",
  redo: "Rehacer",
  print: "Imprimir",
  calendars: "Calendarios",
  calendar: "Calendario",
  resource: "Recurso",
  unassigned: "Sin asignar",
  periodChanged: (title) => `Mostrando ${title}`,
  noEvents: "Sin eventos",
  newEvent: "Nuevo evento",
  editEvent: "Editar evento",
  title: "Título",
  titlePlaceholder: "Título del evento",
  start: "Inicio",
  end: "Fin",
  description: "Descripción",
  repeat: "Repetir",
  repeatNone: "No se repite",
  repeatFrequencies: { daily: "Diariamente", weekly: "Semanalmente", monthly: "Mensualmente", yearly: "Anualmente" },
  repeatUnits: { daily: "días", weekly: "semanas", monthly: "meses", yearly: "años" },
  repeatEvery: "Cada",
  repeatOn: "El",
  repeatUntil: "Hasta",
  weekdaysShort: ["D", "L", "M", "X", "J", "V", "S"],
  editRecurring: "Evento recurrente",
  scopeThis: "Solo este evento",
  scopeFollowing: "Este y los siguientes",
  scopeAll: "Todos los eventos",
  save: "Guardar",
  cancel: "Cancelar",
  remove: "Eliminar",
  weekNumber: (n) => `S${n}`,
  close: "Cerrar",
  goTo: "Ir a una fecha",
  goToYear: "Año",
  goToWeek: "Semana",
  goToDate: "Fecha",
  eventMoved: (t, when) => `${t} movido a ${when}`,
  more: (n) => `+${n} más`,
  eventLabel: (t) => `Evento ${t}`,
};

/** Day offset from today at the given time. */
export const at = (dayOffset: number, h: number, m = 0) => {
  const d = new Date();

  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + dayOffset, h, m);
};

export const labelsFor = (lang: Lang): Partial<Labels> | undefined => (lang === "es" ? es : undefined);
export const localeFor = (lang: Lang) => (lang === "es" ? "es-ES" : "en-US");

const tx = (lang: Lang, es: string, en: string) => (lang === "es" ? es : en);

export const initialEvents = (lang: Lang = "es"): CalendarEvent[] => [
  {
    id: "1",
    title: "Daily",
    start: at(-14, 9),
    end: at(-14, 9, 30),
    color: "#3b82f6",
    recurrence: { freq: "weekly", byWeekday: [1, 2, 3, 4, 5] },
  },
  {
    id: "2",
    title: tx(lang, "Revisión de diseño", "Design review"),
    start: at(0, 9, 15),
    end: at(0, 11),
    color: "#8b5cf6",
    description: "Figma",
  },
  {
    id: "3",
    title: tx(lang, "Comida con el equipo", "Team lunch"),
    start: at(1, 14),
    end: at(1, 15, 30),
    color: "#10b981",
  },
  {
    id: "4",
    title: tx(lang, "Festivo", "Public holiday"),
    start: at(2, 0),
    end: at(3, 0),
    allDay: true,
    color: "#ef4444",
  },
  {
    id: "6",
    title: tx(lang, "Viaje a Madrid", "Trip to Madrid"),
    start: at(3, 0),
    end: at(6, 0),
    allDay: true,
    color: "#06b6d4",
  },
  {
    id: "5",
    title: tx(lang, "Entrega", "Deadline"),
    start: at(-2, 17),
    end: at(-2, 18),
    color: "#f59e0b",
    data: { priority: "high" },
  },
];

export interface CalendarGroup {
  id: string;
  name: string;
  color: string;
}

export const groupList = (lang: Lang = "es"): CalendarGroup[] => [
  { id: "work", name: tx(lang, "Trabajo", "Work"), color: "#1a73e8" },
  { id: "personal", name: "Personal", color: "#33b679" },
  { id: "family", name: tx(lang, "Familia", "Family"), color: "#e67c73" },
  { id: "sport", name: tx(lang, "Deporte", "Sport"), color: "#f6bf26" },
];

/** Events tagged with a calendar group (`data.calendar`), used by the Apple and Google examples. */
export const groupedEvents = (lang: Lang = "es"): CalendarEvent[] => [
  {
    id: "g1",
    title: "Daily",
    start: at(-14, 9),
    end: at(-14, 9, 30),
    color: "#1a73e8",
    data: { calendar: "work" },
    recurrence: { freq: "weekly", byWeekday: [1, 2, 3, 4, 5] },
  },
  {
    id: "g2",
    title: tx(lang, "Revisión de diseño", "Design review"),
    start: at(0, 10),
    end: at(0, 11, 30),
    color: "#1a73e8",
    data: { calendar: "work" },
  },
  {
    id: "g3",
    title: tx(lang, "Gimnasio", "Gym"),
    start: at(-7, 19),
    end: at(-7, 20),
    color: "#f6bf26",
    data: { calendar: "sport" },
    recurrence: { freq: "weekly", byWeekday: [2, 4] },
  },
  {
    id: "g4",
    title: tx(lang, "Cena con Ana", "Dinner with Ana"),
    start: at(1, 21),
    end: at(1, 23),
    color: "#33b679",
    data: { calendar: "personal" },
  },
  {
    id: "g5",
    title: tx(lang, "Cumpleaños de mamá", "Mum's birthday"),
    start: at(2, 0),
    end: at(3, 0),
    allDay: true,
    color: "#e67c73",
    data: { calendar: "family" },
  },
  {
    id: "g6",
    title: tx(lang, "Viaje a Madrid", "Trip to Madrid"),
    start: at(3, 0),
    end: at(6, 0),
    allDay: true,
    color: "#1a73e8",
    data: { calendar: "work" },
  },
  {
    id: "g7",
    title: tx(lang, "Dentista", "Dentist"),
    start: at(4, 16),
    end: at(4, 17),
    color: "#33b679",
    data: { calendar: "personal" },
  },
  {
    id: "g8",
    title: tx(lang, "Planificación trimestral", "Quarterly planning"),
    start: at(5, 12),
    end: at(5, 14),
    color: "#1a73e8",
    data: { calendar: "work" },
  },
];

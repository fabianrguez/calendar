import { type ReactNode, useState } from "react";
import { AgendaWidgetExample } from "./examples/agenda-widget-example";
import { AppleExample } from "./examples/apple-example";
import { BookingExample } from "./examples/booking-example";
import { BusinessHoursExample } from "./examples/business-hours-example";
import { CustomExample } from "./examples/custom-example";
import { CustomModalExample } from "./examples/custom-modal-example";
import { DefaultExample } from "./examples/default-example";
import { EditorialExample } from "./examples/editorial-example";
import { GoogleExample } from "./examples/google-example";
import { HeatmapExample } from "./examples/heatmap-example";
import { NotionExample } from "./examples/notion-example";
import { OutlookExample } from "./examples/outlook-example";
import { ResourcesExample } from "./examples/resources-example";
import { RetroExample } from "./examples/retro-example";
import { ShadcnExample } from "./examples/shadcn-example";
import { SportsExample } from "./examples/sports-example";

const examples: { id: string; label: string; render: () => ReactNode }[] = [
  { id: "default", label: "Por defecto", render: () => <DefaultExample /> },
  { id: "modal", label: "Modal propio", render: () => <CustomModalExample /> },
  { id: "apple", label: "Estilo Apple", render: () => <AppleExample /> },
  { id: "google", label: "Estilo Google", render: () => <GoogleExample /> },
  { id: "notion", label: "Estilo Notion", render: () => <NotionExample /> },
  { id: "outlook", label: "Estilo Outlook", render: () => <OutlookExample /> },
  { id: "editorial", label: "Calendario editorial", render: () => <EditorialExample /> },
  { id: "heatmap", label: "Heatmap de hábitos", render: () => <HeatmapExample /> },
  { id: "retro", label: "Retro / neobrutalista", render: () => <RetroExample /> },
  { id: "sports", label: "Calendario deportivo", render: () => <SportsExample /> },
  { id: "shadcn", label: "shadcn/ui (claro y oscuro)", render: () => <ShadcnExample /> },
  { id: "custom", label: "Render props", render: () => <CustomExample /> },
  { id: "business", label: "Horario laboral y vistas", render: () => <BusinessHoursExample /> },
  { id: "resources", label: "Recursos y capas", render: () => <ResourcesExample /> },
  { id: "booking", label: "Reservas", render: () => <BookingExample /> },
  { id: "widget", label: "Widget agenda", render: () => <AgendaWidgetExample /> },
];

export function App() {
  const [id, setId] = useState(() => location.hash.slice(1) || examples[0].id);
  const current = examples.find((e) => e.id === id) ?? examples[0];

  return (
    <main className="min-h-screen bg-slate-50 p-4">
      <h1 className="text-2xl font-bold text-slate-800">Calendar demo</h1>
      <nav className="my-4 flex flex-wrap gap-1" aria-label="Ejemplos">
        {examples.map((e) => (
          <button
            type="button"
            key={e.id}
            aria-pressed={e.id === current.id}
            onClick={() => {
              setId(e.id);
              history.replaceState(null, "", `#${e.id}`);
            }}
            className={`rounded-full border px-3 py-1 text-sm ${e.id === current.id ? "border-slate-800 bg-slate-800 text-white" : "border-slate-300 bg-white text-slate-600 hover:bg-slate-100"}`}
          >
            {e.label}
          </button>
        ))}
      </nav>
      <div key={current.id}>{current.render()}</div>
    </main>
  );
}

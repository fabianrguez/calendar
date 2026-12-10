import { LangContext } from "@demo/lang";
import { type ComponentType, lazy, type ReactNode, Suspense, useEffect, useRef, useState } from "react";
import type { DemoName } from "./demo-files";

const examples = {
  default: lazy(() => import("@demo/examples/default-example").then((m) => ({ default: m.DefaultExample }))),
  modal: lazy(() => import("@demo/examples/custom-modal-example").then((m) => ({ default: m.CustomModalExample }))),
  apple: lazy(() => import("@demo/examples/apple-example").then((m) => ({ default: m.AppleExample }))),
  google: lazy(() => import("@demo/examples/google-example").then((m) => ({ default: m.GoogleExample }))),
  notion: lazy(() => import("@demo/examples/notion-example").then((m) => ({ default: m.NotionExample }))),
  outlook: lazy(() => import("@demo/examples/outlook-example").then((m) => ({ default: m.OutlookExample }))),
  editorial: lazy(() => import("@demo/examples/editorial-example").then((m) => ({ default: m.EditorialExample }))),
  heatmap: lazy(() => import("@demo/examples/heatmap-example").then((m) => ({ default: m.HeatmapExample }))),
  retro: lazy(() => import("@demo/examples/retro-example").then((m) => ({ default: m.RetroExample }))),
  sports: lazy(() => import("@demo/examples/sports-example").then((m) => ({ default: m.SportsExample }))),
  shadcn: lazy(() => import("@demo/examples/shadcn-example").then((m) => ({ default: m.ShadcnExample }))),
  custom: lazy(() => import("@demo/examples/custom-example").then((m) => ({ default: m.CustomExample }))),
  business: lazy(() =>
    import("@demo/examples/business-hours-example").then((m) => ({ default: m.BusinessHoursExample })),
  ),
  resources: lazy(() => import("@demo/examples/resources-example").then((m) => ({ default: m.ResourcesExample }))),
  booking: lazy(() => import("@demo/examples/booking-example").then((m) => ({ default: m.BookingExample }))),
  store: lazy(() => import("@demo/examples/store-example").then((m) => ({ default: m.StoreExample }))),
  confirm: lazy(() => import("@demo/examples/confirm-move-example").then((m) => ({ default: m.ConfirmMoveExample }))),
  typed: lazy(() => import("@demo/examples/typed-data-example").then((m) => ({ default: m.TypedDataExample }))),
  customview: lazy(() => import("@demo/examples/custom-view-example").then((m) => ({ default: m.CustomViewExample }))),
  widget: lazy(() => import("@demo/examples/agenda-widget-example").then((m) => ({ default: m.AgendaWidgetExample }))),
} satisfies Record<DemoName, ComponentType>;

const text = {
  en: { preview: "Preview", code: "Code" },
  es: { preview: "Vista previa", code: "Código" },
};

/** Mounts children only once the placeholder is close to the viewport. */
function useNearViewport() {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || near) return;
    if (!("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  return [ref, near] as const;
}

/**
 * Live example from apps/demo. Light on purpose: the examples are designed on a light background.
 * `children` is the source code, rendered at build time by Starlight so it follows the site theme.
 */
export function Demo({ name, lang = "en", children }: { name: DemoName; lang?: "en" | "es"; children?: ReactNode }) {
  const Example = examples[name];
  const [ref, near] = useNearViewport();
  const [tab, setTab] = useState<"preview" | "code">("preview");
  const t = text[lang];

  return (
    <div ref={ref} className="not-content my-6">
      <div role="tablist" className="mb-2 flex gap-1 text-sm">
        {(["preview", "code"] as const).map((id) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={`rounded-md px-3 py-1 ${tab === id ? "bg-slate-800 text-white" : "text-slate-500 hover:bg-slate-200 hover:text-slate-900"}`}
          >
            {t[id]}
          </button>
        ))}
      </div>
      <div
        hidden={tab !== "preview"}
        className="min-h-64 overflow-x-auto rounded-xl border border-slate-300 bg-slate-50 p-3 text-slate-900 [color-scheme:light]"
      >
        {near ? (
          <LangContext.Provider value={lang}>
            <Suspense fallback={<div className="h-64 animate-pulse rounded-lg bg-slate-200" />}>
              <Example />
            </Suspense>
          </LangContext.Provider>
        ) : (
          <div className="h-64 rounded-lg bg-slate-200" />
        )}
      </div>
      <div hidden={tab !== "code"} className="max-h-[32rem] overflow-auto">
        {children}
      </div>
    </div>
  );
}

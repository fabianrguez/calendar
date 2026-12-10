import { Calendar } from "@fabianrguez/calendar-react";
import { at, type Lang, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const copy = {
  es: {
    status: { draft: "Borrador", review: "En revisión", published: "Publicado" },
    titles: [
      "Lanzamiento v2",
      "Reel del equipo",
      "Newsletter de diciembre",
      "Tutorial calendario",
      "Caso de éxito",
      "Campaña Navidad",
    ],
    remove: "Eliminar",
    edit: "Editar",
    close: "Cerrar",
  },
  en: {
    status: { draft: "Draft", review: "In review", published: "Published" },
    titles: ["v2 launch", "Team reel", "December newsletter", "Calendar tutorial", "Success story", "Holiday campaign"],
    remove: "Delete",
    edit: "Edit",
    close: "Close",
  },
};

const statusStyle = {
  draft: "bg-amber-100 text-amber-800",
  review: "bg-violet-100 text-violet-800",
  published: "bg-emerald-100 text-emerald-800",
} as const;

const channels = { blog: "📝", instagram: "📸", newsletter: "✉️", youtube: "▶️" } as const;

const postsFor = (lang: Lang) => {
  const [t1, t2, t3, t4, t5, t6] = copy[lang].titles;

  return [
    {
      id: "p1",
      title: t1,
      start: at(-3, 10),
      end: at(-3, 11),
      color: "#10b981",
      data: { status: "published", channel: "blog" },
    },
    {
      id: "p2",
      title: t2,
      start: at(1, 12),
      end: at(1, 13),
      color: "#ec4899",
      data: { status: "review", channel: "instagram" },
    },
    {
      id: "p3",
      title: t3,
      start: at(2, 9),
      end: at(2, 10),
      color: "#3b82f6",
      data: { status: "draft", channel: "newsletter" },
    },
    {
      id: "p4",
      title: t4,
      start: at(2, 17),
      end: at(2, 18),
      color: "#ef4444",
      data: { status: "draft", channel: "youtube" },
    },
    {
      id: "p5",
      title: t5,
      start: at(5, 11),
      end: at(5, 12),
      color: "#10b981",
      data: { status: "review", channel: "blog" },
    },
    {
      id: "p6",
      title: t6,
      start: at(6, 0),
      end: at(10, 0),
      allDay: true,
      color: "#f59e0b",
      data: { status: "draft", channel: "instagram" },
    },
  ];
};

/** Content calendar: month grid with card-like events (channel, status badge) and a custom popover. */
export function EditorialExample() {
  const lang = useLang();
  const t = copy[lang];

  return (
    <Calendar
      labels={labelsFor(lang)}
      locale={localeFor(lang)}
      weekStartsOn={1}
      defaultEvents={postsFor(lang)}
      views={["month", "agenda"]}
      maxEventsPerDay={4}
      popover
      editable
      classNames={{ event: "!rounded-lg !border !border-slate-200 !border-l-4 !bg-white !py-1 shadow-sm" }}
      renderEvent={({ event }) => {
        const key = (event.data?.status ?? "draft") as keyof typeof statusStyle;

        return (
          <div className="flex items-center gap-1">
            <span>{channels[event.data?.channel as keyof typeof channels]}</span>
            <span className="min-w-0 flex-1 truncate font-medium">{event.title}</span>
            <span className={`hidden shrink-0 rounded-full px-1.5 text-[10px] xl:inline ${statusStyle[key]}`}>
              {t.status[key]}
            </span>
          </div>
        );
      }}
      renderEventPopover={({ event, close, edit, remove }) => {
        const key = (event.data?.status ?? "draft") as keyof typeof statusStyle;

        return (
          <div className="flex flex-col gap-2">
            <div className="text-2xl">{channels[event.data?.channel as keyof typeof channels]}</div>
            <div className="font-semibold">{event.title}</div>
            <span className={`self-start rounded-full px-2 py-0.5 text-xs ${statusStyle[key]}`}>{t.status[key]}</span>
            <div className="flex justify-end gap-1 text-xs">
              {remove && (
                <button type="button" onClick={remove} className="rounded border px-2 py-1 text-red-600">
                  {t.remove}
                </button>
              )}
              {edit && (
                <button type="button" onClick={edit} className="rounded border px-2 py-1">
                  {t.edit}
                </button>
              )}
              <button type="button" onClick={close} className="rounded bg-slate-800 px-2 py-1 text-white">
                {t.close}
              </button>
            </div>
          </div>
        );
      }}
    />
  );
}

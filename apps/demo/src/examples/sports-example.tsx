import { Calendar } from "@fabianrguez/calendar-react";
import { at, labelsFor, localeFor } from "../data";
import { useLang } from "../lang";

const copy = {
  es: { close: "Cerrar" },
  en: { close: "Close" },
};

type Match = { home: string; away: string; score?: [number, number]; comp: string };

const teams: Record<string, [string, string, string]> = {
  "Real Norte": ["#ffffff", "#1d4ed8", "N"],
  "Atlético Sur": ["#dc2626", "#ffffff", "A"],
  Bayern: ["#dc2626", "#1e3a8a", "B"],
  Valencia: ["#f8fafc", "#111827", "V"],
  Sevilla: ["#ffffff", "#dc2626", "S"],
  Girona: ["#dc2626", "#fbbf24", "G"],
  Inter: ["#1d4ed8", "#111827", "I"],
  Betis: ["#16a34a", "#ffffff", "B"],
  Barça: ["#1e3a8a", "#b91c1c", "F"],
};

/** Shield crest generated from the team's two colors and initial. */
function Crest({ team, size = 24 }: { team: string; size?: number }) {
  const [a, b, letter] = teams[team] ?? ["#94a3b8", "#475569", team[0]];

  return (
    <svg width={size} height={size * 1.15} viewBox="0 0 24 28" role="img" aria-label={team} className="shrink-0">
      <path d="M2 2h20v13c0 6-5 9-10 11C7 24 2 21 2 15z" fill={a} stroke={b} strokeWidth="2" strokeLinejoin="round" />
      <path d="M12 2h10v13c0 6-5 9-10 11z" fill={b} opacity="0.35" />
      <text x="12" y="17" textAnchor="middle" fontSize="12" fontWeight="800" fill={b === "#ffffff" ? a : b}>
        {letter}
      </text>
    </svg>
  );
}

const colors: Record<string, string> = { Liga: "#16a34a", Copa: "#d97706", Champions: "#2563eb" };

const match = (id: string, day: number, h: number, m: Match) => ({
  id,
  title: `${m.home} - ${m.away}`,
  start: at(day, h),
  end: at(day, h + 2),
  color: colors[m.comp],
  data: m,
});

const matches = [
  match("m1", -9, 21, { home: "Real Norte", away: "Atlético Sur", score: [2, 1], comp: "Liga" }),
  match("m2", -6, 20, { home: "Real Norte", away: "Bayern", score: [1, 1], comp: "Champions" }),
  match("m3", -2, 18, { home: "Valencia", away: "Real Norte", score: [0, 3], comp: "Liga" }),
  match("m4", 2, 21, { home: "Real Norte", away: "Sevilla", comp: "Liga" }),
  match("m5", 5, 19, { home: "Real Norte", away: "Girona", comp: "Copa" }),
  match("m6", 9, 21, { home: "Inter", away: "Real Norte", comp: "Champions" }),
  match("m7", 13, 16, { home: "Betis", away: "Real Norte", comp: "Liga" }),
  match("m8", 20, 21, { home: "Real Norte", away: "Barça", comp: "Liga" }),
];

function Score({ m, compact }: { m: Match; compact?: boolean }) {
  const mid = m.score ? `${m.score[0]} - ${m.score[1]}` : "vs";

  return (
    <div className="flex items-center justify-center gap-1.5 font-semibold">
      <Crest team={m.home} size={22} />
      <span className={m.score ? "tabular-nums" : "text-xs opacity-70"}>{mid}</span>
      <Crest team={m.away} size={22} />
      {!compact && <span className="ml-auto text-[10px] font-normal opacity-70">{m.comp}</span>}
    </div>
  );
}

/** Sports fixtures: crest + score cards in the month, grouped list in the agenda, "match center" popover. */
export function SportsExample() {
  const lang = useLang();
  const t = copy[lang];

  return (
    <Calendar
      labels={labelsFor(lang)}
      locale={localeFor(lang)}
      weekStartsOn={1}
      hour12={false}
      defaultEvents={matches}
      views={["month", "agenda"]}
      agendaDays={60}
      popover
      draggable={false}
      classNames={{ event: "!rounded-lg !border-l-4 text-slate-900" }}
      renderEvent={({ event, timeLabel, view }) => {
        const m = event.data as unknown as Match;

        return view === "agenda" ? (
          <div className="flex items-center gap-3 text-sm">
            <span className="w-24 shrink-0 text-xs text-slate-500">{timeLabel}</span>
            <span className="flex flex-1 items-center gap-2 font-medium">
              <Crest team={m.home} size={18} />
              {m.home}
              <span className="tabular-nums text-slate-500">{m.score ? `${m.score[0]} - ${m.score[1]}` : "vs"}</span>
              <Crest team={m.away} size={18} />
              {m.away}
            </span>
            <span className="rounded-full px-2 py-0.5 text-[11px] text-white" style={{ background: event.color }}>
              {m.comp}
            </span>
          </div>
        ) : (
          <>
            <Score m={m} />
            <div className="text-center text-[10px] opacity-60">{timeLabel}</div>
          </>
        );
      }}
      renderEventPopover={({ event, close }) => {
        const m = event.data as unknown as Match;

        return (
          <div className="flex flex-col items-center gap-2 text-center">
            <div className="text-xs font-medium uppercase tracking-wide" style={{ color: event.color }}>
              {m.comp}
            </div>
            <div className="flex items-center gap-4">
              <Crest team={m.home} size={44} />
              <div className="text-3xl font-black tabular-nums">{m.score ? `${m.score[0]} - ${m.score[1]}` : "vs"}</div>
              <Crest team={m.away} size={44} />
            </div>
            <div className="text-sm font-medium">
              {m.home} - {m.away}
            </div>
            <div className="text-xs text-slate-500">
              {event.start.toLocaleString(localeFor(lang), { dateStyle: "full", timeStyle: "short" })}
            </div>
            <button type="button" onClick={close} className="mt-1 rounded border px-3 py-1 text-xs hover:bg-slate-100">
              {t.close}
            </button>
          </div>
        );
      }}
    />
  );
}

import { useState } from "react";
import { Circle, Loader2, Radio, Square, Video } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Match, Team } from "@/lib/tournament/types";
import type { RecordingActions, RecordingConfig } from "./MatchDetailsSheet";

const teamLabel = (t: Team) => t.players.map((p) => `${p.firstName} ${p.lastName}`).join(" / ");

/** Bandeau « Matchs en cours » : lance / arrête l'enregistrement via l'API (actions de PlanningBoard). */
export function LiveMatchesBar({
  matches,
  onOpenDetails,
  actions,
  config,
}: {
  matches: Match[];
  onOpenDetails: (id: string) => void;
  actions: RecordingActions;
  config: RecordingConfig;
}) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const live = matches.filter((m) => m.status === "live" || m.recording === "on" || m.recording === "starting");
  if (live.length === 0) return null;

  const toggleRec = async (m: Match, e: { stopPropagation: () => void }) => {
    e.stopPropagation();
    setBusyId(m.id);
    try {
      if (m.recording === "on") await actions.stop(m.id);
      else await actions.start(m.id);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="shrink-0">
      <div className="mb-2 flex items-center gap-2">
        <Radio className="size-4 text-ms-red" />
        <span className="text-xs font-bold uppercase tracking-wide text-ms-sub">Matchs en cours</span>
        <span className="rounded-full bg-ms-red/15 px-2 py-0.5 text-[11px] font-semibold text-ms-red">{live.length}</span>
      </div>

      <div className="ms-scrollbar flex gap-3 overflow-x-auto pb-1">
        {live.map((m) => {
          const rec = m.recording === "on";
          const starting = m.recording === "starting" || busyId === m.id;
          const canStart = config.enabled && m.status !== "done";
          return (
            <div
              key={m.id}
              role="button"
              tabIndex={0}
              onClick={() => onOpenDetails(m.id)}
              onKeyDown={(e) => { if (e.key === "Enter") onOpenDetails(m.id); }}
              className="flex w-[280px] shrink-0 cursor-pointer flex-col gap-2.5 rounded-[14px] border border-ms-border bg-ms-card p-3 transition hover:border-ms-cyan/40"
            >
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-bold text-ms-text">{m.court}</span>
                <span className="flex items-center gap-1 text-[11px] font-semibold text-ms-red">
                  <Circle className="size-2 animate-pulse fill-ms-red text-ms-red" /> {rec ? "REC" : "EN COURS"}
                </span>
              </div>

              <div className="flex items-center gap-2 text-[13px]">
                <span className="min-w-0 flex-1 truncate font-semibold text-ms-cyan">{teamLabel(m.teamA)}</span>
                <span className="text-ms-muted">vs</span>
                <span className="min-w-0 flex-1 truncate text-right font-semibold text-ms-amber">{teamLabel(m.teamB)}</span>
              </div>

              {m.sets.length > 0 && (
                <div className="flex gap-1.5 text-[12px] font-bold tabular-nums text-ms-sub">
                  {m.sets.map((s, i) => (<span key={i}>{s[0]}-{s[1]}</span>))}
                </div>
              )}

              {(rec || canStart) && (
                <button
                  type="button"
                  disabled={starting}
                  onClick={(e) => toggleRec(m, e)}
                  className={cn(
                    "mt-0.5 flex h-9 items-center justify-center gap-1.5 rounded-[10px] text-[13px] font-bold transition disabled:opacity-60",
                    rec ? "bg-ms-red/15 text-ms-red hover:bg-ms-red/25" : "bg-ms-cyan/15 text-ms-cyan hover:bg-ms-cyan/25",
                  )}
                >
                  {starting ? (<><Loader2 className="size-4 animate-spin" /> Patientez…</>)
                    : rec ? (<><Square className="size-3.5 fill-ms-red" /> Arrêter l'enregistrement</>)
                    : (<><Video className="size-4" /> Lancer l'enregistrement</>)}
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
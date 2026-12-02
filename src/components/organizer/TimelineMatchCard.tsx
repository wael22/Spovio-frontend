import { Video } from "lucide-react"
import type { Match, Team } from "@/lib/tournament/types"
import { fmtTime, fullName } from "@/lib/tournament/utils"
import { Avatar, STATUS_STYLES, StatusPill } from "./shared"

function TeamBlock({ team, side }: { team: Team; side: "A" | "B" }) {
  return (
    <ul className="min-w-0 flex-1 space-y-1">
      {team.players.map((p) => (
        <li key={p.id} className="flex min-w-0 items-center gap-1.5">
          <Avatar player={p} side={side} size={18} />
          <span className="truncate text-[12px] font-medium leading-4 text-ms-text">{fullName(p)}</span>
        </li>
      ))}
    </ul>
  )
}

export function TimelineMatchCard({ match, left, width, onOpen }: { match: Match; left: number; width: number; onOpen: (id: string) => void }) {
  const style = STATUS_STYLES[match.status]
  return (
    <button type="button" onClick={(e) => { e.stopPropagation(); onOpen(match.id) }}
      className="absolute top-1.5 bottom-1.5 flex flex-col overflow-hidden rounded-[12px] border px-2.5 py-1.5 text-left transition hover:brightness-125"
      style={{ left, width, ...style.card }}>
      <div className="flex items-center gap-1.5">
        <span className="truncate text-[11px] font-semibold text-ms-sub">{`${fmtTime(match.start)} – ${fmtTime(match.start + match.duration)}`}</span>
        <span className="ml-auto"><StatusPill match={match} /></span>
      </div>
      <div className="flex min-h-0 flex-1 items-center gap-2">
        <TeamBlock team={match.teamA} side="A" />
        <span className="flex size-5 shrink-0 items-center justify-center rounded-full border border-ms-border bg-ms-bg text-[8px] font-bold text-ms-muted">VS</span>
        <TeamBlock team={match.teamB} side="B" />
      </div>
      <div className="flex items-center justify-end gap-1.5">
        <span className="inline-flex h-4 items-center rounded-md border border-ms-border px-1 text-[9px] font-semibold text-ms-sub">{match.launchMode === "auto" ? "Auto" : "Manuel"}</span>
        {match.video && <Video className="size-3 text-ms-cyan" aria-label="Vidéo" />}
      </div>
    </button>
  )
}
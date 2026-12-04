import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { Clock, Loader2, MapPin } from "lucide-react"
import { organizerService } from "@/lib/api"
import { fmtDayShort } from "@/lib/tournament/utils"

type LiveMatch = { token: string; team_a: string; team_b: string; court: string; state: string; rec_started_at: number | null; live_url: string | null; date: string; start: string }

const pad = (n: number) => String(n).padStart(2, "0")
const fmtElapsed = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600)
  return h ? `${h}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}` : `${pad(Math.floor(s / 60))}:${pad(s % 60)}`
}

/** Lives auxquels le joueur est invité : cartes au format vidéo, en tête de la grille de Mes vidéos. */
export function LiveMatchesStrip() {
  const navigate = useNavigate()
  const [matches, setMatches] = useState<LiveMatch[]>([])
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    let alive = true
    const load = () => organizerService.myLiveMatches()
      .then(({ data }) => { if (alive) setMatches(data.matches || []) })
      .catch(() => { /* pas de live : rien à afficher */ })
    load()
    const t = setInterval(load, 20_000)            // apparaît au début du match, disparaît à la fin
    return () => { alive = false; clearInterval(t) }
  }, [])
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  if (!matches.length) return null

  return (<>{matches.map((m) => (
    <button key={m.token} type="button" onClick={() => navigate(`/match-live/${m.token}`)}
      className="group overflow-hidden rounded-2xl border border-border/50 bg-card text-left transition hover:border-red-500/60">
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        {m.live_url
          ? <iframe src={m.live_url} title="Direct" tabIndex={-1} allow="autoplay" className="pointer-events-none size-full border-none" />
          : <div className="flex size-full items-center justify-center gap-2 text-sm text-white/70"><Loader2 className="size-4 animate-spin" />Démarrage du direct…</div>}
        <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-red-500 px-2.5 py-1 text-xs font-bold text-white">
          <span className="size-1.5 animate-pulse rounded-full bg-white" />Live
        </span>
        {m.rec_started_at && <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-white"><Clock className="size-3" />{fmtElapsed(now - m.rec_started_at)}</span>}
      </div>
      <div className="p-4">
        <p className="truncate font-semibold">{m.team_a}</p>
        <p className="truncate font-semibold">{m.team_b}</p>
        <p className="mt-3 flex items-center gap-1.5 border-t border-border/50 pt-3 text-sm text-muted-foreground">
          {fmtDayShort(m.date)} · {m.start}<MapPin className="ml-2 size-3.5" />{m.court}
        </p>
      </div>
    </button>))}</>)
}

import { useEffect, useState } from "react"
import { Clock, Loader2, MapPin, MoreVertical, Play, Radio, Share2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { LiveShareDialog } from "@/components/organizer/LiveShareDialog"
import { organizerService } from "@/lib/api"
import { fmtDayShort } from "@/lib/tournament/utils"

type LiveMatch = { token: string; team_a: string; team_b: string; court: string; state: string; rec_started_at: number | null; live_url: string | null; date: string; start: string; invited?: string[] }

const pad = (n: number) => String(n).padStart(2, "0")
const fmtElapsed = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600)
  return h ? `${h}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}` : `${pad(Math.floor(s / 60))}:${pad(s % 60)}`
}

function LiveFrame({ m, now, interactive }: { m: LiveMatch; now: number; interactive?: boolean }) {
  return (<div className="relative aspect-video w-full overflow-hidden bg-black">
    {m.live_url
      ? <iframe src={m.live_url} title="Direct" tabIndex={interactive ? 0 : -1} allow="autoplay; fullscreen" allowFullScreen
          className={interactive ? "size-full border-none" : "pointer-events-none size-full border-none"} />
      : <div className="flex size-full items-center justify-center gap-2 text-sm text-white/70"><Loader2 className="size-4 animate-spin" />Démarrage du direct…</div>}
    <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-red-500 px-2.5 py-1 text-[11px] font-bold tracking-[0.12em] text-white">
      <span className="size-1.5 animate-pulse rounded-full bg-white" />{interactive ? "REC" : "LIVE"}
    </span>
    {m.rec_started_at && <span className={interactive
      ? "pointer-events-none absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-white"
      : "pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-white"}>
      {!interactive && <Clock className="size-3" />}{fmtElapsed(now - m.rec_started_at)}</span>}
  </div>)
}

/** Lives auxquels le joueur est invité : cartes en tête de Mes vidéos ; au clic, fenêtre du direct (design organisateur) + partage. */
export function LiveMatchesStrip({ refreshKey = 0 }: { refreshKey?: number }) {
  const [matches, setMatches] = useState<LiveMatch[]>([])
  const [openToken, setOpenToken] = useState<string | null>(null)
  const [shareToken, setShareToken] = useState<string | null>(null)   // partage depuis le menu ⋮ ou depuis la fenêtre du direct
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    let alive = true
    const load = () => organizerService.myLiveMatches()
      .then(({ data }) => { if (alive) setMatches(data.matches || []) })
      .catch(() => { /* pas de live : rien à afficher */ })
    load()
    // juste après un lancement : on recharge vite, le direct met quelques secondes à démarrer
    const quick = refreshKey ? [2000, 6000, 12000].map((ms) => setTimeout(load, ms)) : []
    const t = setInterval(load, 20_000)            // apparaît au début du match, disparaît à la fin
    return () => { alive = false; clearInterval(t); quick.forEach(clearTimeout) }
  }, [refreshKey])
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const open = matches.find((m) => m.token === openToken) || null   // match terminé -> la fenêtre se ferme
  const sharing = matches.find((m) => m.token === shareToken) || null
  if (!matches.length) return null

  return (<>
    {matches.map((m) => (
      <div key={m.token} role="button" tabIndex={0} onClick={() => setOpenToken(m.token)}
        onKeyDown={(e) => { if (e.key === "Enter") setOpenToken(m.token) }}
        className="group relative cursor-pointer overflow-hidden rounded-2xl border border-border/50 bg-card text-left transition hover:border-red-500/60">
        <LiveFrame m={m} now={now} />
        {/* Menu ⋮ comme sur les cartes vidéo : regarder, partager */}
        <div className="absolute right-3 top-3" onClick={(e) => e.stopPropagation()}>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8 bg-black/40 text-white hover:bg-black/60">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => setOpenToken(m.token)}><Play className="mr-2 h-4 w-4" />Lire</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setShareToken(m.token)}><Share2 className="mr-2 h-4 w-4" />Partager</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <div className="p-4">
          <p className="truncate font-semibold">{m.team_a}</p>
          {m.team_b && <p className="truncate font-semibold">{m.team_b}</p>}
          <p className="mt-3 flex items-center gap-1.5 border-t border-border/50 pt-3 text-sm text-muted-foreground">
            {fmtDayShort(m.date)} · {m.start}<MapPin className="ml-2 size-3.5" />{m.court}
          </p>
        </div>
      </div>))}

    <Dialog open={!!open} onOpenChange={(o) => !o && setOpenToken(null)}>
      <DialogContent className="w-[95vw] max-w-3xl gap-0 overflow-hidden border-ms-border bg-ms-card p-0 text-ms-text sm:max-w-3xl">
        {open && (<>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-ms-border px-5 py-4 pr-12">
            <div className="min-w-0">
              <DialogTitle className="truncate text-lg font-bold">{open.team_a}{open.team_b && <> <span className="font-normal text-ms-muted">vs</span> {open.team_b}</>}</DialogTitle>
              <DialogDescription className="mt-0.5 text-[13px] text-ms-sub">{open.court} · {fmtDayShort(open.date)} · {open.start}</DialogDescription>
            </div>
            <button type="button" onClick={() => setShareToken(open.token)}
              className="inline-flex h-10 items-center gap-2 rounded-[11px] border border-ms-red/40 bg-ms-bg px-3.5 text-[13px] font-semibold text-ms-red transition hover:border-ms-red">
              <Radio className="size-4" />Partager le live
            </button>
          </div>
          <div className="space-y-3 p-5">
            <div className="overflow-hidden rounded-[16px] border border-ms-border"><LiveFrame m={open} now={now} interactive /></div>
            <div className="space-y-1.5 rounded-[14px] border border-ms-border bg-ms-bg p-3">
              <p className="text-sm font-semibold">{open.team_a}</p>
              {open.team_b && <p className="text-sm font-semibold">{open.team_b}</p>}
            </div>
          </div>
        </>)}
      </DialogContent>
    </Dialog>

    <LiveShareDialog liveToken={sharing?.token ?? null} recipients={sharing?.invited ?? []} title={sharing ? (sharing.team_b ? `${sharing.team_a} vs ${sharing.team_b}` : sharing.team_a) : ""}
      open={!!sharing} onOpenChange={(o) => { if (!o) setShareToken(null) }} />
  </>)
}
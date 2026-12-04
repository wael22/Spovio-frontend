import { useEffect, useState } from "react"
import { Clock, Loader2, MapPin, Share2 } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { organizerService } from "@/lib/api"
import { fmtDayShort } from "@/lib/tournament/utils"

type LiveMatch = { token: string; team_a: string; team_b: string; court: string; state: string; rec_started_at: number | null; live_url: string | null; date: string; start: string }

const pad = (n: number) => String(n).padStart(2, "0")
const fmtElapsed = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600)
  return h ? `${h}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}` : `${pad(Math.floor(s / 60))}:${pad(s % 60)}`
}

/** Partage du live : feuille de partage du téléphone si disponible, sinon copie du lien. */
async function shareLive(m: LiveMatch) {
  const url = `${window.location.origin}/match-live/${m.token}`
  const title = `Live : ${m.team_a} vs ${m.team_b}`
  try {
    if (navigator.share) { await navigator.share({ title, text: `${title} (${m.court})`, url }); return }
    await navigator.clipboard.writeText(url)
    toast.success("Lien du live copié", { description: "La personne se connecte, puis retrouve le live dans ses vidéos." })
  } catch (e: any) {
    if (e?.name !== "AbortError") toast.error("Impossible de partager le lien")
  }
}

function LiveFrame({ m, now, interactive }: { m: LiveMatch; now: number; interactive?: boolean }) {
  return (<div className="relative aspect-video w-full overflow-hidden bg-black">
    {m.live_url
      ? <iframe src={m.live_url} title="Direct" tabIndex={interactive ? 0 : -1} allow="autoplay; fullscreen" allowFullScreen
          className={interactive ? "size-full border-none" : "pointer-events-none size-full border-none"} />
      : <div className="flex size-full items-center justify-center gap-2 text-sm text-white/70"><Loader2 className="size-4 animate-spin" />Démarrage du direct…</div>}
    <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-red-500 px-2.5 py-1 text-xs font-bold text-white">
      <span className="size-1.5 animate-pulse rounded-full bg-white" />{interactive ? "REC" : "Live"}
    </span>
    {m.rec_started_at && <span className={interactive
      ? "pointer-events-none absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-white"
      : "pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 font-mono text-xs font-bold tabular-nums text-white"}>
      {!interactive && <Clock className="size-3" />}{fmtElapsed(now - m.rec_started_at)}</span>}
  </div>)
}

/** Lives auxquels le joueur est invité : cartes en tête de Mes vidéos ; au clic, le direct s'ouvre en grand (comme chez l'organisateur). */
export function LiveMatchesStrip() {
  const [matches, setMatches] = useState<LiveMatch[]>([])
  const [openToken, setOpenToken] = useState<string | null>(null)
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
  const open = matches.find((m) => m.token === openToken) || null   // match terminé -> la fenêtre se ferme
  if (!matches.length) return null

  return (<>
    {matches.map((m) => (
      <button key={m.token} type="button" onClick={() => setOpenToken(m.token)}
        className="group overflow-hidden rounded-2xl border border-border/50 bg-card text-left transition hover:border-red-500/60">
        <LiveFrame m={m} now={now} />
        <div className="p-4">
          <p className="truncate font-semibold">{m.team_a}</p>
          <p className="truncate font-semibold">{m.team_b}</p>
          <p className="mt-3 flex items-center gap-1.5 border-t border-border/50 pt-3 text-sm text-muted-foreground">
            {fmtDayShort(m.date)} · {m.start}<MapPin className="ml-2 size-3.5" />{m.court}
          </p>
        </div>
      </button>))}

    <Dialog open={!!open} onOpenChange={(o) => !o && setOpenToken(null)}>
      <DialogContent className="w-[95vw] max-w-[1100px] sm:max-w-[1100px] gap-0 overflow-hidden p-0">
        {open && (<>
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/50 px-6 py-5 pr-14">
            <div className="min-w-0">
              <DialogTitle className="text-xl font-bold">{open.team_a} <span className="font-normal text-muted-foreground">vs</span> {open.team_b}</DialogTitle>
              <DialogDescription className="mt-1">{open.court} · {fmtDayShort(open.date)} · {open.start}</DialogDescription>
            </div>
            <button type="button" onClick={() => shareLive(open)}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-red-500/50 px-4 text-sm font-semibold text-red-500 transition hover:bg-red-500/10">
              <Share2 className="size-4" />Partager le live
            </button>
          </div>
          <div className="space-y-4 p-6">
            <div className="overflow-hidden rounded-2xl border border-border/50"><LiveFrame m={open} now={now} interactive /></div>
            <div className="space-y-2 rounded-xl border border-border/50 p-4">
              <p className="font-semibold">{open.team_a}</p>
              <p className="font-semibold">{open.team_b}</p>
            </div>
          </div>
        </>)}
      </DialogContent>
    </Dialog>
  </>)
}
import { useEffect, useRef, useState } from "react"
import { ArrowLeftRight, CheckCircle2, Clock, Hand, Loader2, Minus, Pencil, Plus, RotateCcw, Sparkles, Square, Timer, Trash2, Video, Zap } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Sheet, SheetContent, SheetTitle, SheetDescription } from "@/components/ui/sheet"
import type { Match, SetScore } from "@/lib/tournament/types"
import { fmtDayShort, fmtDuration, fmtPhone, fmtTime, fullName } from "@/lib/tournament/utils"
import { Avatar, PhaseBadge, StatusPill } from "./shared"
import { toISODate } from "./DayStrip"
import { organizerService } from "@/lib/api"

type OnUpdate = (id: string, patch: Partial<Match>) => void

const KEYFRAMES = `
@keyframes msWave { 0%,100% { transform: scaleY(.2) } 50% { transform: scaleY(1) } }
@keyframes msIn { from { opacity: 0; transform: translateY(6px) scale(.98) } to { opacity: 1; transform: none } }
@keyframes msShine { 0% { transform: translateX(-150%) skewX(-12deg) } 60%,100% { transform: translateX(350%) skewX(-12deg) } }
.ms-wave span { animation: msWave 1s ease-in-out infinite; transform-origin: center }
.ms-in { animation: msIn .3s ease-out both }
.ms-shine { animation: msShine 2.6s ease-in-out infinite }
`

const pad = (n: number) => String(n).padStart(2, "0")
const toHM = (min: number) => `${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`
const fromHM = (v: string) => { const [h, mm] = v.split(":").map(Number); return (h || 0) * 60 + (mm || 0) }
const nowMinutes = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes() }
const fmtMin = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${pad(m % 60)}`)
const fmtElapsed = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600)
  return h ? `${h}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}` : `${pad(Math.floor(s / 60))}:${pad(s % 60)}`
}
function useNow(active: boolean, every = 1000) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { if (!active) return; const t = setInterval(() => setNow(Date.now()), every); return () => clearInterval(t) }, [active, every])
  return now
}

function TeamBlock({ match, side }: { match: Match; side: "A" | "B" }) {
  const team = side === "A" ? match.teamA : match.teamB
  return (<div className="min-w-0 rounded-[16px] border border-ms-border p-4">
    <div className="mb-3 flex items-center justify-between gap-2"><p className="truncate font-bold text-ms-text">{team.name}</p><span className="shrink-0 text-[11px] font-bold tracking-[0.14em] text-ms-sub">{`ÉQUIPE ${side}`}</span></div>
    <ul className="space-y-3">{team.players.map((p) => (<li key={p.id} className="flex min-w-0 items-start gap-3">
      <Avatar player={p} side={side} size={34} />
      <div className="min-w-0 flex-1"><p className="truncate font-semibold text-ms-text">{fullName(p)}</p><p className="truncate text-xs text-ms-sub">{p.email}</p>{p.phone && <p className="text-xs text-ms-sub">{fmtPhone(p.phone)}</p>}</div>
      <span className={cn("shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1", p.account === "active" ? "bg-ms-green/10 text-[#4ADE80] ring-ms-green/40" : "bg-ms-amber/10 text-[#FBBF24] ring-ms-amber/40")}>{p.account === "active" ? "Compte actif" : "Invité"}</span>
    </li>))}</ul>
  </div>)
}

/* ---------- Score : noms fixes à gauche, sets qui défilent après 3 ---------- */
function ScoreCard({ match, onUpdate }: { match: Match; onUpdate: OnUpdate }) {
  const sets = match.sets
  const scrollRef = useRef<HTMLDivElement>(null)
  const prevLen = useRef(sets.length)

  // nouveau set → on défile jusqu'à lui
  useEffect(() => {
    if (sets.length > prevLen.current) scrollRef.current?.scrollTo({ left: scrollRef.current.scrollWidth, behavior: "smooth" })
    prevLen.current = sets.length
  }, [sets.length])

  const setScore = (idx: number, which: 0 | 1, val: number) => {
    const next = sets.map((s) => [...s] as SetScore)
    next[idx][which] = Math.max(0, Math.min(99, val || 0))
    onUpdate(match.id, { sets: next })
  }
  const btn = "flex size-7 items-center justify-center rounded-md border border-ms-border text-ms-sub transition hover:text-ms-text disabled:opacity-40"
  const input = "h-10 w-full rounded-md border bg-ms-bg text-center font-mono text-sm font-bold outline-none transition focus:border-ms-cyan [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"

  return (<div className="min-w-0 rounded-[16px] border border-ms-border p-4">
    <div className="mb-3 flex items-center justify-between">
      <span className="text-[11px] font-bold tracking-[0.14em] text-ms-sub">
        SCORE{sets.length > 3 && <span className="ml-2 font-semibold tracking-normal text-ms-muted">{`· ${sets.length} sets`}</span>}
      </span>
      <div className="flex items-center gap-1">
        <button type="button" aria-label="Retirer un set" onClick={() => onUpdate(match.id, { sets: sets.slice(0, -1) })} disabled={sets.length === 0} className={btn}><Minus className="size-3.5" /></button>
        <button type="button" aria-label="Ajouter un set" onClick={() => onUpdate(match.id, { sets: [...sets, [0, 0]] })} className={btn}><Plus className="size-3.5" /></button>
      </div>
    </div>

    {sets.length === 0 ? <p className="text-xs text-ms-muted">Aucun set — clique sur + pour saisir le score.</p> : (
      <div className="flex min-w-0 gap-2">
        {/* noms d'équipe : fixes */}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="h-4" />
          <span className="flex h-10 items-center truncate text-sm font-semibold text-ms-text">{match.teamA.name}</span>
          <span className="flex h-10 items-center truncate text-sm font-semibold text-ms-text">{match.teamB.name}</span>
        </div>

        {/* sets : 3 visibles, scroll horizontal au-delà */}
        <div ref={scrollRef} className="ms-scrollbar min-w-0 max-w-[172px] shrink-0 overflow-x-auto pb-1.5">
          <div className="flex w-max gap-2">
            {sets.map((s, i) => (
              <div key={i} className="ms-in flex w-[52px] shrink-0 flex-col gap-2">
                <span className="h-4 text-center text-[10px] font-bold tracking-[0.12em] text-ms-muted">{`SET ${i + 1}`}</span>
                {([0, 1] as const).map((which) => {
                  const won = s[which] > s[1 - which]
                  return (<input key={which} type="number" min={0} max={99} value={s[which]} onChange={(e) => setScore(i, which, Number(e.target.value))}
                    className={cn(input, won ? (which === 0 ? "border-ms-cyan/50 text-ms-cyan" : "border-ms-amber/50 text-[#FBBF24]") : "border-ms-border text-ms-text")} />)
                })}
              </div>
            ))}
          </div>
        </div>
      </div>
    )}
  </div>)
}

/* ---------- Actions d'enregistrement (fournies par PlanningBoard, appellent l'API) ---------- */
export type RecordingActions = {
  start: (id: string) => Promise<void>
  stop: (id: string) => Promise<void>
  extend: (id: string, minutes: number) => Promise<void>
  switchCourt: (id: string, courtId: number) => Promise<void>
  remove: (id: string) => Promise<void>
}
export type RecordingConfig = { enabled: boolean; auto: boolean; maxMinutes: number; extendStep: number }
const WARN_BEFORE_MIN = 20   // alerte « se termine dans … » affichée 20 min avant la fin

/* ---------- Mode de lancement : pilule qui glisse ---------- */
function LaunchModeCard({ match, onUpdate }: { match: Match; onUpdate: OnUpdate }) {
  const manual = match.launchMode === "manual"
  const locked = match.recording !== "off" && match.recording !== undefined && match.recording !== "reported"
  return (<div className="min-w-0 rounded-[16px] border border-ms-border p-4">
    <p className="mb-2 text-[11px] font-bold tracking-[0.14em] text-ms-sub">MODE DE LANCEMENT</p>
    <div className={cn("relative grid grid-cols-2 gap-1 rounded-[10px] border border-ms-border p-1", locked && "pointer-events-none opacity-60")}>
      <span aria-hidden className="absolute inset-y-1 left-1 w-[calc(50%-6px)] rounded-[8px] bg-ms-cyan/15 ring-1 ring-ms-cyan/50 transition-transform duration-300 ease-out"
        style={{ transform: manual ? "translateX(calc(100% + 4px))" : "none" }} />
      {(["auto", "manual"] as const).map((mode) => {
        const active = match.launchMode === mode
        const Icon = mode === "auto" ? Zap : Hand
        return (<button key={mode} type="button" onClick={() => { if (!active) { onUpdate(match.id, { launchMode: mode }); toast.success(mode === "auto" ? "Mode automatique" : "Mode manuel") } }}
          className={cn("relative z-10 flex h-9 items-center justify-center gap-1.5 rounded-[8px] text-[13px] font-semibold transition-colors", active ? "text-ms-cyan" : "text-ms-sub hover:text-ms-text")}>
          <Icon className="size-3.5" />{mode === "auto" ? "Automatique" : "Manuel"}
        </button>)
      })}
    </div>
  </div>)
}

/* ---------- Bouton « Lancer » (manuel, ou « Lancer maintenant » en auto) ---------- */
function LaunchButton({ match, actions, config, label = "Lancer l'enregistrement", compact = false }: { match: Match; actions: RecordingActions; config: RecordingConfig; label?: string; compact?: boolean }) {
  const [busy, setBusy] = useState(false)
  const go = async () => { setBusy(true); try { await actions.start(match.id) } finally { setBusy(false) } }
  if (!config.enabled) {
    return <p className="rounded-[10px] bg-ms-bg px-3 py-2.5 text-center text-xs text-ms-muted ring-1 ring-ms-border">Enregistrement désactivé sur cet environnement</p>
  }
  if (compact) {
    return (<button type="button" onClick={go} disabled={busy} className="inline-flex h-8 items-center gap-1.5 rounded-[9px] bg-ms-cyan/15 px-3 text-xs font-bold text-ms-cyan ring-1 ring-ms-cyan/40 transition hover:bg-ms-cyan/25 disabled:opacity-50">
      {busy ? <Loader2 className="size-3.5 animate-spin" /> : <Video className="size-3.5" />}{label}
    </button>)
  }
  return (<button type="button" onClick={go} disabled={busy}
    className="group relative flex h-12 w-full items-center justify-center gap-2.5 overflow-hidden rounded-[12px] bg-gradient-to-r from-ms-sky to-ms-cyan font-bold text-white shadow-[0_8px_24px_-8px_rgba(34,211,238,.6)] transition hover:brightness-110 active:scale-[.98] disabled:opacity-60">
    {!busy && <span aria-hidden className="ms-shine pointer-events-none absolute inset-y-0 left-0 w-1/4 bg-white/25" />}
    <span className="relative flex size-5 items-center justify-center">
      {busy ? <Loader2 className="size-4 animate-spin" /> : (<><span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-white/40" /><Video className="relative size-4" /></>)}
    </span>
    {busy ? "Démarrage de la caméra…" : label}
  </button>)
}

/* ---------- Direct : flux vidéo du terrain (MediaMTX) ; sinon dernière image rafraîchie toutes les 3 s ---------- */
export function LivePreview({ matchId, elapsed, liveUrl }: { matchId: string; elapsed: string; liveUrl?: string | null }) {
  const [src, setSrc] = useState<string | null>(null)
  const [fails, setFails] = useState(0)
  useEffect(() => {
    if (liveUrl) return                       // vrai flux disponible : pas d'appel vers Lightsail
    let alive = true
    const tick = async () => {
      try {
        const { data } = await organizerService.livePreview(matchId)
        if (!alive) return
        if (!data?.type?.startsWith("image/")) throw new Error("pas une image")
        const url = URL.createObjectURL(data)
        setSrc((prev) => { if (prev) URL.revokeObjectURL(prev); return url })
        setFails(0)
      } catch {
        if (alive) setFails((f) => f + 1)
      }
    }
    tick()
    const t = setInterval(tick, 3000)
    return () => { alive = false; clearInterval(t); setSrc((prev) => { if (prev) URL.revokeObjectURL(prev); return null }) }
  }, [matchId, liveUrl])

  return (<div className="relative aspect-video w-full overflow-hidden rounded-[12px] bg-black ring-1 ring-ms-red/40">
    {liveUrl ? <iframe src={liveUrl} title="Direct" allow="autoplay; fullscreen" allowFullScreen className="size-full border-none" />
      : src && fails < 3 ? <img src={src} alt="" onError={() => setFails(3)} className="size-full object-cover" /> : (
      <div className="flex size-full flex-col items-center justify-center gap-2 text-center">
        {fails < 3 ? <Loader2 className="size-6 animate-spin text-ms-muted" /> : <Video className="size-6 text-ms-muted" />}
        <p className="text-xs font-semibold text-ms-sub">{fails < 3 ? "Connexion à la caméra…" : "Aperçu indisponible"}</p>
        {fails >= 3 && <p className="px-4 text-[11px] text-ms-muted">L'enregistrement continue normalement. La vidéo sera dans Replays après l'arrêt.</p>}
      </div>
    )}
    <span className="pointer-events-none absolute left-2.5 top-2.5 inline-flex items-center gap-1.5 rounded-full bg-ms-red/90 px-2 py-0.5 text-[10px] font-bold tracking-[0.14em] text-white">
      <span className="size-1.5 animate-pulse rounded-full bg-white" />REC
    </span>
    <span className="pointer-events-none absolute right-2.5 top-2.5 rounded-full bg-black/65 px-2 py-0.5 font-mono text-[12px] font-bold tabular-nums text-white">{elapsed}</span>
    {!liveUrl && src && fails < 3 && <span className="absolute bottom-2 left-2.5 rounded-full bg-black/55 px-2 py-0.5 text-[10px] text-white/80">Direct · image toutes les 3 s</span>}
  </div>)
}

/* ---------- Changer de terrain pendant le match (la partie en cours est conservée, la suite est gratuite) ---------- */
function SwitchCourtPanel({ match, onSwitch, disabled }: { match: Match; onSwitch: (courtId: number, liveUrl?: string | null) => Promise<void>; disabled: boolean }) {
  const [open, setOpen] = useState(false)
  const [courts, setCourts] = useState<{ id: number; name: string; liveUrl?: string | null }[] | null>(null)
  const [target, setTarget] = useState<number | "">("")
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    if (!open || courts) return
    organizerService.getMyCourts().then(({ data }) => setCourts(data.courts.filter((c) => c.id !== match.courtId).map((c) => ({ id: c.id, name: c.name, liveUrl: c.liveUrl }))))
      .catch(() => setCourts([]))
  }, [open, courts, match.courtId])
  const switches = Math.max(0, (match.parts?.length || 1) - 1)        // changements de terrain déjà faits
  if (switches >= 2) return (
    <p className="flex h-10 w-full items-center justify-center gap-2 rounded-[12px] border border-ms-border bg-ms-bg text-xs font-semibold text-ms-muted">
      <ArrowLeftRight className="size-4" />Terrain déjà changé 2 fois (maximum atteint)
    </p>)
  if (!open) return (
    <button type="button" disabled={disabled} onClick={() => setOpen(true)}
      className="flex h-10 w-full items-center justify-center gap-2 rounded-[12px] border border-ms-border bg-ms-bg text-sm font-semibold text-ms-sub transition hover:border-ms-cyan/50 hover:text-ms-cyan disabled:opacity-40">
      <ArrowLeftRight className="size-4" />Changer de terrain
    </button>)
  return (<div className="ms-in space-y-2 rounded-[12px] border border-ms-cyan/40 bg-ms-cyan/5 p-3">
    <p className="flex items-center gap-2 text-sm font-bold text-ms-text"><ArrowLeftRight className="size-4 text-ms-cyan" />Changer de terrain</p>
    <p className="text-xs leading-5 text-ms-sub">{`La vidéo actuelle (${match.court}) est conservée comme partie ${(match.parts?.length || 1)}. L'enregistrement reprend sur le nouveau terrain, sans crédit supplémentaire.`}</p>
    <select value={target} onChange={(e) => setTarget(e.target.value ? Number(e.target.value) : "")} disabled={busy || !courts}
      className="h-10 w-full rounded-[10px] border border-ms-border bg-ms-card px-3 text-sm font-semibold text-ms-text outline-none focus:border-ms-cyan">
      <option value="">{courts === null ? "Chargement des terrains…" : courts.length ? "Choisir le nouveau terrain" : "Aucun autre terrain attribué"}</option>
      {(courts ?? []).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
    </select>
    <div className="grid grid-cols-2 gap-2">
      <button type="button" disabled={busy} onClick={() => { setOpen(false); setTarget("") }}
        className="h-10 rounded-[10px] border border-ms-border text-sm font-semibold text-ms-text hover:bg-ms-bg">Annuler</button>
      <button type="button" disabled={busy || target === ""} onClick={async () => { setBusy(true); try { await onSwitch(target as number, courts?.find((c) => c.id === target)?.liveUrl) } finally { setBusy(false); setOpen(false); setTarget("") } }}
        className="flex h-10 items-center justify-center gap-2 rounded-[10px] bg-gradient-to-r from-ms-sky to-ms-cyan text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-40">
        {busy ? <Loader2 className="size-4 animate-spin" /> : <ArrowLeftRight className="size-4" />}Déplacer
      </button>
    </div>
  </div>)
}

/* ---------- Enregistrement en cours : aperçu + chrono + fin prévue + prolongation (manuel et auto) + arrêt ---------- */
const EXTEND_CHOICES = [5, 10, 15, 20, 30]    // options de prolongation (minutes)
function RecordingLive({ match, actions, config }: { match: Match; actions: RecordingActions; config: RecordingConfig }) {
  const now = useNow(true)
  const [busy, setBusy] = useState<"stop" | "extend" | null>(null)
  const notified = useRef(false)
  const [pendingLive, setPendingLive] = useState<string | null>(null)   // live du nouveau terrain pendant le changement
  const manual = match.launchMode === "manual"
  const startedAt = match.recStartedAt ?? now
  const elapsed = now - startedAt
  // manuel et auto : arrêt automatique à la fin du match (90 min + prolongations) ; en manuel on peut aussi arrêter avant
  const plannedMin = match.recPlannedMinutes ?? match.duration
  const remainingMin = Math.ceil((plannedMin * 60_000 - elapsed) / 60_000)
  const warn = remainingMin <= WARN_BEFORE_MIN
  const capLeft = Math.max(0, config.maxMinutes - plannedMin)              // minutes encore ajoutables (plafond total)
  const choices = EXTEND_CHOICES.filter((m) => m <= config.extendStep)
  const run = async (kind: "stop" | "extend", fn: () => Promise<void>) => { setBusy(kind); try { await fn() } finally { setBusy(null) } }
  const extend = (m: number) => run("extend", () => actions.extend(match.id, m))

  // à l'entrée dans la zone d'alerte : la carte d'alerte de la fiche clignote 30 s et défile à l'écran
  // (la notification, avec le nom du match, est envoyée par PlanningBoard pour TOUS les matchs en cours)
  const alertRef = useRef<HTMLDivElement>(null)
  const [flash, setFlash] = useState(false)
  useEffect(() => {
    if (!warn) { notified.current = false; return }      // prolongé : on pourra re-signaler à la prochaine approche
    if (remainingMin <= 0 || notified.current) return
    notified.current = true
    setFlash(true)
    alertRef.current?.scrollIntoView({ behavior: "smooth", block: "center" })
    const t = setTimeout(() => setFlash(false), 30_000)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [warn])

  return (<div className="ms-in min-w-0 space-y-3">
    <LivePreview matchId={match.id} elapsed={fmtElapsed(elapsed)} liveUrl={pendingLive ?? match.liveUrl} />

    {warn ? (
      <div ref={alertRef} className={cn("ms-in space-y-2 rounded-[12px] bg-ms-amber/10 p-3 ring-1 ring-ms-amber/40", flash && "ring-2 ring-ms-amber")}>
        <p className="flex items-center gap-2 text-sm font-bold text-[#FBBF24]">
          <Timer className="size-4 animate-pulse" />
          {remainingMin > 0 ? (manual ? `Arrêt automatique dans ${remainingMin} min si personne ne l'arrête` : `L'enregistrement se termine dans ${remainingMin} min`) : "Fin de l'enregistrement en cours…"}
        </p>
        <p className="text-xs text-ms-sub">{capLeft > 0 ? `Le match continue ? Prolongez sans couper la vidéo · encore ${capLeft} min possibles (max ${config.maxMinutes} min)` : `Durée maximale atteinte (${config.maxMinutes} min)`}</p>
        {capLeft > 0 && (<div className="grid grid-cols-3 gap-1.5 sm:grid-cols-5">
          {choices.map((m) => (
            <button key={m} type="button" disabled={m > capLeft || busy !== null} onClick={() => extend(m)}
              className="flex h-9 items-center justify-center gap-1 rounded-[9px] bg-ms-amber/20 text-[13px] font-bold text-[#FBBF24] ring-1 ring-ms-amber/50 transition hover:bg-ms-amber/30 active:scale-[.97] disabled:opacity-35">
              {busy === "extend" ? <Loader2 className="size-3.5 animate-spin" /> : <Plus className="size-3.5" />}{m} min
            </button>))}
        </div>)}
      </div>
    ) : (
      <p className="flex items-center gap-1.5 text-xs text-ms-sub">{manual ? <Hand className="size-3.5 shrink-0" /> : <Clock className="size-3.5 shrink-0" />}
        {manual ? `Mode manuel : arrêtez quand vous voulez · sinon arrêt automatique dans ${fmtMin(Math.max(0, remainingMin))} · prolongation proposée ${WARN_BEFORE_MIN} min avant`
          : `Fin prévue dans ${fmtMin(Math.max(0, remainingMin))} · prolongation proposée ${WARN_BEFORE_MIN} min avant la fin`}
      </p>
    )}

    <SwitchCourtPanel match={match} disabled={busy !== null} onSwitch={(courtId, live) => { setPendingLive(live ?? null); return actions.switchCourt(match.id, courtId).finally(() => setPendingLive(null)) }} />

    <button type="button" disabled={busy !== null} onClick={() => run("stop", () => actions.stop(match.id))}
      className="flex h-11 w-full items-center justify-center gap-2 rounded-[12px] bg-ms-red/15 text-sm font-bold text-ms-red ring-1 ring-ms-red/40 transition hover:bg-ms-red/25 active:scale-[.98] disabled:opacity-50">
      {busy === "stop" ? <Loader2 className="size-4 animate-spin" /> : <Square className="size-3.5 fill-current" />}Arrêter l'enregistrement
    </button>
  </div>)
}

/* ---------- Mode automatique (avant le lancement) : heure décalable ---------- */
function AutoSchedule({ match, onUpdate, actions, config }: { match: Match; onUpdate: OnUpdate; actions: RecordingActions; config: RecordingConfig }) {
  const recStart = match.recordingStart ?? match.start
  const delay = recStart - match.start
  const isToday = match.date === toISODate(new Date())
  useNow(isToday, 30_000)
  const left = recStart - nowMinutes()
  const status = !config.auto ? "Lancement automatique désactivé sur cet environnement"
    : !isToday ? `Démarre automatiquement à ${fmtTime(recStart)}`
    : left > 0 ? `Démarre automatiquement dans ${fmtMin(left)}` : "Démarrage automatique imminent…"
  const setStart = (min: number) => onUpdate(match.id, { recordingStart: Math.max(0, Math.min(24 * 60 - 1, min)) })

  return (<div className="ms-in min-w-0 space-y-3">
    <div className="flex min-w-0 items-center gap-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ms-cyan/12 text-ms-cyan ring-1 ring-ms-cyan/30"><Clock className="size-4" /></span>
      <div className="min-w-0 flex-1"><p className="text-sm font-semibold text-ms-text">Heure de début</p><p className={cn("truncate text-xs", config.auto ? "text-ms-sub" : "text-[#FBBF24]")}>{status}</p></div>
      <input type="time" value={toHM(recStart)} onChange={(e) => setStart(fromHM(e.target.value))}
        className="h-10 shrink-0 rounded-[10px] border border-ms-border bg-ms-bg px-2 font-mono text-sm text-ms-text outline-none focus:border-ms-cyan focus:ring-2 focus:ring-ms-cyan/20" />
    </div>
    <div className="flex flex-wrap items-center gap-1.5">
      {[-5, 5, 10, 15].map((d) => (
        <button key={d} type="button" onClick={() => setStart(recStart + d)}
          className="h-7 rounded-full border border-ms-border px-2.5 font-mono text-[11px] font-semibold text-ms-sub transition hover:border-ms-cyan/50 hover:text-ms-cyan active:scale-95">
          {d > 0 ? `+${d}` : d} min
        </button>))}
      {delay !== 0 && (<button type="button" onClick={() => setStart(match.start)} className="ms-in ml-auto inline-flex items-center gap-1 text-xs font-semibold text-ms-cyan hover:underline"><RotateCcw className="size-3" />Heure du match</button>)}
    </div>
    {delay !== 0 && (<p key={delay} className="ms-in rounded-[10px] bg-ms-amber/10 px-3 py-2 text-xs font-semibold text-[#FBBF24] ring-1 ring-ms-amber/30">
      {`Décalé de ${delay > 0 ? "+" : "−"}${fmtMin(Math.abs(delay))} par rapport au début du match (${fmtTime(match.start)})`}
    </p>)}
    <div className="flex items-center justify-between gap-2 border-t border-ms-border pt-3">
      <span className="text-xs text-ms-muted">Besoin de démarrer tout de suite ?</span>
      <LaunchButton match={match} actions={actions} config={config} label="Lancer maintenant" compact />
    </div>
  </div>)
}

function RecordingCard({ match, onUpdate, actions, config }: { match: Match; onUpdate: OnUpdate; actions: RecordingActions; config: RecordingConfig }) {
  const state = match.recording ?? "off"
  return (<div className="min-w-0 rounded-[16px] border border-ms-border p-4">
    <div className="mb-3 flex items-center justify-between gap-2">
      <p className="text-[11px] font-bold tracking-[0.14em] text-ms-sub">ENREGISTREMENT</p>
      <div className="flex items-center gap-1.5">
        {match.aiRequested && <span className="inline-flex items-center gap-1 rounded-full bg-[#8B5CF6]/15 px-2 py-0.5 text-[10px] font-bold text-[#A78BFA]"><Sparkles className="size-3" />IA</span>}
        <span className="text-xs font-semibold text-ms-sub">
          {state === "on" && match.recStartedAt
            ? `En cours depuis ${new Date(match.recStartedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} · ${match.launchMode === "auto" ? "Automatique" : "Manuel"}`
            : match.launchMode === "auto" ? "Automatique" : "Manuel"}
        </span>
      </div>
    </div>
    {state === "on" ? <RecordingLive match={match} actions={actions} config={config} />
      : state === "starting" ? <p className="flex items-center justify-center gap-2 py-3 text-sm text-ms-sub"><Loader2 className="size-4 animate-spin" />Démarrage de la caméra…</p>
      : match.status === "done" ? <p className="flex items-center gap-2 text-sm text-ms-sub"><CheckCircle2 className="size-4 text-[#4ADE80]" />{match.recElapsedMs ? `Enregistrement terminé (${fmtElapsed(match.recElapsedMs)}) — la vidéo est en cours de traitement` : "Match terminé"}</p>
      : match.launchMode === "auto" ? <AutoSchedule match={match} onUpdate={onUpdate} actions={actions} config={config} />
      : <LaunchButton match={match} actions={actions} config={config} />}
  </div>)
}

function Body({ match, onUpdate, onEdit, actions, config }: { match: Match; onUpdate: OnUpdate; onEdit: (id: string) => void; actions: RecordingActions; config: RecordingConfig }) {
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState(false)
  const recording = match.recording === "on" || match.recording === "starting"
  const [confirmFinish, setConfirmFinish] = useState(false)
  const finish = async () => {
    // pendant l'enregistrement : 2e clic de confirmation (évite d'arrêter la vidéo par erreur)
    if (match.recording === "on" && !confirmFinish) { setConfirmFinish(true); setTimeout(() => setConfirmFinish(false), 4000); return }
    setConfirmFinish(false)
    setBusy(true)
    try {
      if (match.recording === "on") await actions.stop(match.id)
      else { onUpdate(match.id, { status: "done" }); toast.success("Match terminé") }
    } finally { setBusy(false) }
  }
  const remove = async () => {
    if (!confirmDelete) { setConfirmDelete(true); setTimeout(() => setConfirmDelete(false), 4000); return }
    setBusy(true); try { await actions.remove(match.id) } finally { setBusy(false) }
  }
  return (<div className="flex h-full min-w-0 flex-col">
    <style>{KEYFRAMES}</style>
    <div className="shrink-0 border-b border-ms-border p-5 pr-12">
      <div className="flex flex-wrap items-center gap-2">
        <PhaseBadge phase={match.phase} /><span className="text-sm font-semibold text-ms-text">{match.court}</span>
        <span className="text-xs text-ms-sub">· {fmtDayShort(match.date)} · {fmtTime(match.start)}–{fmtTime(match.start + match.duration)} ({fmtDuration(match.duration)})</span>
        <span className="ml-auto"><StatusPill match={match} /></span>
      </div>
    </div>
    <div className="ms-scrollbar min-h-0 min-w-0 flex-1 space-y-4 overflow-y-auto overflow-x-hidden p-5">
      <TeamBlock match={match} side="A" /><TeamBlock match={match} side="B" />
      <ScoreCard match={match} onUpdate={onUpdate} />
      <LaunchModeCard match={match} onUpdate={onUpdate} />
      <RecordingCard match={match} onUpdate={onUpdate} actions={actions} config={config} />

      {match.history.length > 0 && (<div className="min-w-0 rounded-[16px] border border-ms-border p-4"><p className="mb-2 text-[11px] font-bold tracking-[0.14em] text-ms-sub">HISTORIQUE</p>
        <ul className="space-y-1.5">{match.history.map((h, i) => (<li key={i} className="flex gap-2 text-sm text-ms-sub"><span className="shrink-0 font-mono text-ms-text">{h.time}</span><span className="min-w-0">· {h.label}</span></li>))}</ul></div>)}
    </div>

    <div className="shrink-0 space-y-2 border-t border-ms-border p-4">
      {match.status !== "done" && (<button type="button" disabled={busy} onClick={finish} className="flex h-11 w-full items-center justify-center gap-2 rounded-[12px] bg-ms-red font-bold text-white transition hover:brightness-110 disabled:opacity-60">{busy ? <Loader2 className="size-4 animate-spin" /> : <Square className="size-4" />}{confirmFinish ? " Confirmer : arrêter la vidéo et terminer" : " Terminer le match"}</button>)}
      <div className="grid grid-cols-2 gap-2">
        <button type="button" disabled={recording || busy} onClick={() => onEdit(match.id)} title={recording ? "Arrêtez d'abord l'enregistrement" : undefined} className="flex h-11 items-center justify-center gap-2 rounded-[12px] border border-ms-border text-sm font-semibold text-ms-text transition hover:bg-ms-bg disabled:opacity-40"><Pencil className="size-4" /> Modifier</button>
        <button type="button" disabled={recording || busy} onClick={remove} title={recording ? "Arrêtez d'abord l'enregistrement" : undefined}
          className={cn("flex h-11 items-center justify-center gap-2 rounded-[12px] border text-sm font-semibold transition disabled:opacity-40", confirmDelete ? "border-ms-red bg-ms-red/15 text-ms-red" : "border-ms-border text-ms-text hover:bg-ms-bg")}>
          <Trash2 className="size-4" />{confirmDelete ? "Confirmer ?" : "Supprimer"}
        </button>
      </div>
    </div>
  </div>)
}

export function MatchDetailsSheet({ match, onClose, onUpdate, onEdit, actions, config }: { match: Match | null; onClose: () => void; onUpdate: OnUpdate; onEdit: (id: string) => void; actions: RecordingActions; config: RecordingConfig }) {
  return (<Sheet open={!!match} onOpenChange={(o) => !o && onClose()}>
    <SheetContent side="right" className="w-full overflow-hidden border-ms-border bg-ms-card p-0 text-ms-text sm:max-w-[460px]">
      <SheetTitle className="sr-only">Détails du match</SheetTitle>
      <SheetDescription className="sr-only">Détails et gestion du match</SheetDescription>
      {match && <Body match={match} onUpdate={onUpdate} onEdit={onEdit} actions={actions} config={config} />}
    </SheetContent>
  </Sheet>)
}
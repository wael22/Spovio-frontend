import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode, type ButtonHTMLAttributes } from "react"
import { CalendarDays, Check, ChevronLeft, ChevronRight, Hand, Loader2, Mail, Plus, Search, Sparkles, UserCheck, UserPlus, Video, Zap } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import type { Match, Player, Team } from "@/lib/tournament/types"
import { DAY_END, DAY_START, fmtTime, occupiedUntil } from "@/lib/tournament/utils"
import { GradientButton, TEAM_COLORS } from "./shared"
import { toISODate } from "./DayStrip"
import { organizerService, type OrganizerPlayer } from "@/lib/api"
import { PlayerAvatar, PlayerFormDialog, playerMatches, playerName } from "./PlayersBoard"

const DUR = 90 // durée de réservation d'un créneau : 1h30
type PlayerDraft = { firstName: string; lastName: string; email: string }
type TeamDraft = { name: string; players: [PlayerDraft, PlayerDraft] }
type MatchDraft = { date: string; start: number; court: string; launchMode: Match["launchMode"]; aiRequested: boolean; teamA: TeamDraft; teamB: TeamDraft }
type Errors = Record<string, string>
type Prefill = { date?: string; court?: string; start?: number; player?: PlayerDraft }

const TIME_OPTIONS = Array.from({ length: (DAY_END - DAY_START - DUR) / 30 + 1 }, (_, i) => DAY_START + i * 30)
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const WEEK = ["L", "M", "M", "J", "V", "S", "D"]
const KEYFRAMES = `@keyframes msPop { from { opacity: 0; transform: translateY(-4px) scale(.98) } to { opacity: 1; transform: none } } .ms-pop { animation: msPop .22s ease-out both }`

const addDays = (iso: string, n: number) => { const [y, m, d] = iso.split("-").map(Number); return toISODate(new Date(y, m - 1, d + n)) }
const parseISO = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d) }
const emptyPlayer = (): PlayerDraft => ({ firstName: "", lastName: "", email: "" })
const emptyTeam = (): TeamDraft => ({ name: "", players: [emptyPlayer(), emptyPlayer()] })

/** heure passée (seulement si la date est aujourd'hui) */
const isPast = (date: string, t: number) => { const now = new Date(); return date === toISODate(now) && t < now.getHours() * 60 + now.getMinutes() }
/** Règle : on ne peut pas COMMENCER pendant un autre match du terrain (de son début jusqu'à sa fin). Commencer avant est autorisé. */
const startFree = (matches: Match[], date: string, court: string, t: number) =>
  !matches.some((m) => m.date === date && m.court === court && m.start <= t && t < occupiedUntil(m))
const isBookable = (matches: Match[], date: string, court: string, t: number) => !isPast(date, t) && startFree(matches, date, court, t)
const firstBookable = (matches: Match[], date: string, court: string) => TIME_OPTIONS.find((t) => isBookable(matches, date, court, t))

function OutlineButton({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type="button" className={cn("inline-flex h-11 items-center justify-center gap-2 rounded-[12px] border border-ms-border bg-ms-bg px-4 text-sm font-semibold text-ms-text transition hover:border-ms-slate hover:bg-ms-card", className)} {...props} />
}
function SectionLabel({ children }: { children: ReactNode }) { return <p className="mb-2 text-[11px] font-bold tracking-[0.14em] text-ms-sub">{children}</p> }
function FieldError({ message }: { message?: string }) { return message ? <p className="mt-1 text-[11px] font-medium text-ms-red">{message}</p> : null }
function TextField({ label, value, onChange, error, placeholder, type = "text", icon, srLabel = false, inputMode }: { label: string; value: string; onChange: (v: string) => void; error?: string; placeholder?: string; type?: string; icon?: ReactNode; srLabel?: boolean; inputMode?: "numeric" | "email" | "text" }) {
  const id = useId()
  return (<div className="min-w-0">{srLabel ? <label htmlFor={id} className="sr-only">{label}</label> : <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-ms-sub">{label}</label>}
    <div className={cn("flex h-10 items-center rounded-[10px] border bg-ms-bg transition focus-within:border-ms-cyan focus-within:ring-2 focus-within:ring-ms-cyan/20", error ? "border-ms-red/70" : "border-ms-border")}>
      {icon && <span className="pl-3 text-ms-muted">{icon}</span>}
      <input id={id} type={type} value={value} inputMode={inputMode} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="h-full w-full min-w-0 bg-transparent px-3 text-[13px] text-ms-text outline-none placeholder:text-ms-muted" />
    </div><FieldError message={error} /></div>)
}

/* ---------- Petit calendrier (« Autre date ») ---------- */
function MiniCalendar({ value, onChange, marked }: { value: string; onChange: (d: string) => void; marked: Set<string> }) {
  const today = toISODate(new Date())
  const [vy, vm] = value.split("-").map(Number)
  const [view, setView] = useState({ y: vy, m: vm - 1 })
  const first = new Date(view.y, view.m, 1)
  const offset = (first.getDay() + 6) % 7
  const nDays = new Date(view.y, view.m + 1, 0).getDate()
  const cells: (string | null)[] = [...Array(offset).fill(null), ...Array.from({ length: nDays }, (_, i) => toISODate(new Date(view.y, view.m, i + 1)))]
  const [ty, tm] = today.split("-").map(Number)
  const atCurrentMonth = view.y === ty && view.m === tm - 1
  const move = (d: number) => setView((v) => { const n = new Date(v.y, v.m + d, 1); return { y: n.getFullYear(), m: n.getMonth() } })
  const navBtn = "flex size-8 items-center justify-center rounded-[8px] text-ms-sub transition hover:bg-ms-card hover:text-ms-text disabled:opacity-30"

  return (<div className="ms-pop mt-2 w-full max-w-[340px] rounded-[14px] border border-ms-border bg-ms-bg p-3">
    <div className="mb-2 flex items-center justify-between">
      <button type="button" onClick={() => move(-1)} disabled={atCurrentMonth} className={navBtn} aria-label="Mois précédent"><ChevronLeft className="size-4" /></button>
      <span className="text-sm font-bold capitalize text-ms-text">{first.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })}</span>
      <button type="button" onClick={() => move(1)} className={navBtn} aria-label="Mois suivant"><ChevronRight className="size-4" /></button>
    </div>
    <div className="grid grid-cols-7 gap-1 text-center">
      {WEEK.map((w, i) => <span key={i} className="pb-1 text-[10px] font-bold text-ms-muted">{w}</span>)}
      {cells.map((d, i) => {
        if (!d) return <span key={`e${i}`} />
        const selected = d === value, isToday = d === today, past = d < today
        return (<button key={d} type="button" disabled={past} onClick={() => onChange(d)}
          className={cn("relative mx-auto flex size-9 items-center justify-center rounded-[9px] text-[13px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-25",
            selected ? "bg-gradient-to-br from-ms-sky to-ms-cyan text-white" : isToday ? "text-ms-cyan ring-1 ring-inset ring-ms-cyan/50 hover:bg-ms-cyan/10" : "text-ms-text hover:bg-ms-card")}>
          {Number(d.slice(8))}
          {marked.has(d) && !selected && <span aria-hidden className="absolute bottom-1 size-1 rounded-full bg-ms-cyan" />}
        </button>)
      })}
    </div>
  </div>)
}

/* ---------- Barre des heures (scroll horizontal) ---------- */
function TimeStrip({ matches, date, court, value, onChange }: { matches: Match[]; date: string; court: string; value: number; onChange: (t: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const box = ref.current
    const el = box?.querySelector<HTMLElement>(`[data-t="${value}"]`)
    if (box && el) box.scrollTo({ left: el.offsetLeft - box.clientWidth / 2 + el.clientWidth / 2, behavior: "smooth" })
  }, [value, date, court])
  const scrollBy = (dir: -1 | 1) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.7, behavior: "smooth" })
  const arrow = "flex size-9 shrink-0 items-center justify-center rounded-[10px] text-ms-sub transition hover:bg-ms-card hover:text-ms-text"

  return (<div className="flex w-full min-w-0 items-center gap-1">
    <button type="button" aria-label="Heures précédentes" onClick={() => scrollBy(-1)} className={arrow}><ChevronLeft className="size-4" /></button>
    <div ref={ref} className="ms-scrollbar relative flex min-w-0 flex-1 gap-1.5 overflow-x-auto pb-1.5">
      {TIME_OPTIONS.map((t) => {
        const past = isPast(date, t)
        const busy = !past && !startFree(matches, date, court, t)
        const selected = t === value && !past && !busy
        return (<button key={t} data-t={t} type="button" disabled={past || busy} onClick={() => onChange(t)} title={busy ? "Terrain occupé" : past ? "Heure passée" : undefined}
          className={cn("h-10 w-[66px] shrink-0 rounded-[10px] border font-mono text-[13px] font-semibold transition active:scale-95 disabled:cursor-not-allowed",
            selected ? "border-ms-cyan bg-ms-cyan/15 text-ms-cyan"
              : busy ? "border-ms-red/20 bg-ms-red/5 text-ms-red/50 line-through"
              : past ? "border-ms-border bg-ms-bg text-ms-muted opacity-30"
              : "border-ms-border bg-ms-bg text-ms-sub hover:border-ms-cyan/50 hover:text-ms-text")}>
          {fmtTime(t)}
        </button>)
      })}
    </div>
    <button type="button" aria-label="Heures suivantes" onClick={() => scrollBy(1)} className={arrow}><ChevronRight className="size-4" /></button>
  </div>)
}

/* ---------- Créneau : Date → Terrain → Heure → Enregistrement ---------- */
function SlotPicker({ draft, matches, courts, aiCourts, errors, update }: { draft: MatchDraft; matches: Match[]; courts: string[]; aiCourts: string[]; errors: Errors; update: (p: Partial<MatchDraft>) => void }) {
  const [calOpen, setCalOpen] = useState(false)
  const today = toISODate(new Date())
  const marked = new Set(matches.map((m) => m.date))
  const manual = draft.launchMode === "manual"

  const days = Array.from({ length: 14 }, (_, i) => addDays(today, i))
  if (!days.includes(draft.date)) days.push(draft.date)

  // change date/terrain → si l'heure n'est plus réservable, prend la première libre
  const setSlot = (patch: Partial<MatchDraft>) => {
    const next = { ...draft, ...patch }
    const start = isBookable(matches, next.date, next.court, next.start) ? next.start : (firstBookable(matches, next.date, next.court) ?? next.start)
    update({ ...patch, start })
  }
  const pill = "h-10 min-w-0 truncate rounded-[10px] border px-2 text-[13px] font-semibold transition active:scale-95"
  const pillOn = "border-ms-cyan bg-ms-cyan/15 text-ms-cyan"
  const pillOff = "border-ms-border bg-ms-bg text-ms-sub hover:border-ms-cyan/50 hover:text-ms-text"
  const noSlot = !!draft.court && firstBookable(matches, draft.date, draft.court) === undefined

  return (<div className="w-full min-w-0 space-y-5">
    {/* DATE */}
    <div className="min-w-0">
      <SectionLabel>DATE</SectionLabel>
      <div className="ms-scrollbar flex w-full min-w-0 gap-1.5 overflow-x-auto pb-1">
        {days.map((d) => {
          const dt = parseISO(d), selected = d === draft.date
          return (<button key={d} type="button" onClick={() => { setSlot({ date: d }); setCalOpen(false) }}
            className={cn("relative flex h-[62px] w-[54px] shrink-0 flex-col items-center justify-center rounded-[12px] border transition active:scale-95", selected ? pillOn : pillOff)}>
            <span className="text-[10px] font-semibold uppercase">{d === today ? "Auj." : dt.toLocaleDateString("fr-FR", { weekday: "short" }).replace(".", "")}</span>
            <span className="text-[17px] font-bold leading-5">{dt.getDate()}</span>
            <span className="text-[10px]">{dt.toLocaleDateString("fr-FR", { month: "short" }).replace(".", "")}</span>
            {marked.has(d) && !selected && <span aria-hidden className="absolute bottom-1 size-1 rounded-full bg-ms-cyan" />}
          </button>)
        })}
        <button type="button" onClick={() => setCalOpen((o) => !o)}
          className={cn("flex h-[62px] w-[70px] shrink-0 flex-col items-center justify-center gap-1 rounded-[12px] border border-dashed text-[10px] font-semibold transition", calOpen ? "border-ms-cyan text-ms-cyan" : "border-ms-border text-ms-sub hover:border-ms-cyan/50 hover:text-ms-cyan")}>
          <CalendarDays className="size-4" />Autre date
        </button>
      </div>
      {calOpen && <MiniCalendar value={draft.date} marked={marked} onChange={(date) => { setSlot({ date }); setCalOpen(false) }} />}
    </div>

    {/* TERRAIN : uniquement ceux attribués par l'admin */}
    <div className="min-w-0">
      <SectionLabel>TERRAIN</SectionLabel>
      {courts.length === 0 ? (
        <p className="rounded-[10px] bg-ms-amber/10 px-3 py-2.5 text-xs font-semibold text-[#FBBF24] ring-1 ring-ms-amber/30">Aucun terrain ne vous a été attribué. Contactez l'administrateur.</p>
      ) : (
        <div className="grid min-w-0 grid-cols-2 gap-2 sm:grid-cols-4">
          {courts.map((c) => (<button key={c} type="button" onClick={() => setSlot({ court: c })} className={cn(pill, draft.court === c ? pillOn : pillOff)}>{c}</button>))}
        </div>
      )}
      <FieldError message={errors.court} />
    </div>

    {/* HEURE : dépend du terrain choisi */}
    {courts.length > 0 && (<div className="min-w-0">
      <SectionLabel>HEURE</SectionLabel>
      <TimeStrip matches={matches} date={draft.date} court={draft.court} value={draft.start} onChange={(start) => update({ start })} />
      {noSlot && <p className="mt-1 text-[11px] text-ms-red">Aucun créneau libre sur ce terrain ce jour-là</p>}
    </div>)}

    {/* ENREGISTREMENT VIDÉO */}
    <div className="flex min-w-0 flex-wrap items-center gap-3 rounded-[14px] border border-ms-border bg-ms-bg p-3">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ms-cyan/12 text-ms-cyan ring-1 ring-ms-cyan/30"><Video className="size-4" /></span>
      <p className="min-w-0 flex-1 text-sm font-bold text-ms-text">Enregistrement vidéo</p>
      <div className="relative grid h-10 w-[230px] shrink-0 grid-cols-2 gap-1 rounded-[11px] border border-ms-border bg-ms-card p-1">
        <span aria-hidden className="absolute inset-y-1 left-1 w-[calc(50%-6px)] rounded-[8px] bg-ms-cyan/15 ring-1 ring-ms-cyan/50 transition-transform duration-300 ease-out" style={{ transform: manual ? "translateX(calc(100% + 4px))" : "none" }} />
        {(["auto", "manual"] as const).map((mode) => {
          const Icon = mode === "auto" ? Zap : Hand
          return (<button key={mode} type="button" onClick={() => update({ launchMode: mode })}
            className={cn("relative z-10 flex items-center justify-center gap-1.5 text-[12px] font-semibold transition-colors", draft.launchMode === mode ? "text-ms-cyan" : "text-ms-sub hover:text-ms-text")}>
            <Icon className="size-3.5" />{mode === "auto" ? "Automatique" : "Manuel"}
          </button>)
        })}
      </div>
    </div>

    {/* ANALYSE IA : seulement si le terrain choisi est équipé */}
    {aiCourts.includes(draft.court) && (
      <label className="ms-pop flex min-w-0 cursor-pointer items-center gap-3 rounded-[14px] border border-[#8B5CF6]/30 bg-[#8B5CF6]/5 p-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[#8B5CF6]/15 text-[#A78BFA] ring-1 ring-[#8B5CF6]/30"><Sparkles className="size-4" /></span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold text-ms-text">Analyse de match par IA</p>
          <p className="truncate text-xs text-ms-sub">Chaque point et service retrouvés en un clic dans la vidéo</p>
        </div>
        {/* Case dessinée à la main : la case du navigateur reste noire en mode sombre */}
        <span className="relative inline-flex size-5 shrink-0">
          <input type="checkbox" checked={draft.aiRequested} onChange={(e) => update({ aiRequested: e.target.checked })}
            className="peer absolute inset-0 m-0 cursor-pointer appearance-none rounded-[6px] border-2 border-[#8B5CF6]/50 bg-ms-card transition checked:border-[#8B5CF6] checked:bg-[#8B5CF6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]/40" />
          <Check strokeWidth={3} className="pointer-events-none absolute inset-0 m-auto size-3.5 text-white opacity-0 transition peer-checked:opacity-100" />
        </span>
      </label>
    )}
  </div>)
}



/* ---------- Choix d'un joueur : liste déroulante avec recherche (prénom, nom, email) ---------- */
function PlayerPicker({ label, value, roster, taken, error, onChange, onCreated }: { label: string; value: PlayerDraft; roster: OrganizerPlayer[]; taken: string[]; error?: string; onChange: (p: PlayerDraft) => void; onCreated: (p: OrganizerPlayer) => void }) {
  const [q, setQ] = useState("")
  const [open, setOpen] = useState(false)
  const [creating, setCreating] = useState<null | { email?: string; first_name?: string; last_name?: string }>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => { if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open])

  const results = roster.filter((p) => !taken.includes(p.email) && playerMatches(p, q))
  const pick = (p: OrganizerPlayer) => { onChange({ firstName: p.first_name, lastName: p.last_name, email: p.email }); setQ(""); setOpen(false) }
  // « Nouveau joueur » : on reprend ce qui a été tapé (email, ou prénom + nom)
  const newInitial = () => q.includes("@") ? { email: q.trim() } : { first_name: q.trim().split(/\s+/)[0] ?? "", last_name: q.trim().split(/\s+/).slice(1).join(" ") }

  if (value.email) {
    const known = roster.find((p) => p.email === value.email)
    const shown = { first_name: value.firstName, last_name: value.lastName, email: value.email, photo_url: known?.photo_url ?? null }
    return (<div className="flex h-12 min-w-0 items-center gap-2.5 rounded-[10px] border border-ms-border bg-ms-bg px-2.5">
      <PlayerAvatar player={shown} size="size-8 text-xs" />
      <div className="min-w-0 flex-1"><p className="truncate text-[13px] font-semibold text-ms-text">{playerName(shown)}</p><p className="truncate text-[11px] text-ms-muted">{value.email}</p></div>
      <button type="button" onClick={() => { onChange({ firstName: "", lastName: "", email: "" }); setOpen(true) }} className="shrink-0 rounded-[8px] px-2 py-1 text-[11px] font-semibold text-ms-sub transition hover:bg-ms-card hover:text-ms-cyan">Changer</button>
    </div>)
  }

  return (<div ref={boxRef} className="relative min-w-0">
    <div className={cn("flex h-10 items-center rounded-[10px] border bg-ms-bg transition focus-within:border-ms-cyan focus-within:ring-2 focus-within:ring-ms-cyan/20", error ? "border-ms-red/70" : "border-ms-border")}>
      <span className="pl-3 text-ms-muted"><Search className="size-3.5" /></span>
      <input aria-label={label} value={q} onFocus={() => setOpen(true)} onChange={(e) => { setQ(e.target.value); setOpen(true) }} placeholder="Rechercher un joueur (prénom, nom, email)" className="h-full w-full min-w-0 bg-transparent px-3 text-[13px] text-ms-text outline-none placeholder:text-ms-muted" />
    </div>
    {open && (<div className="ms-pop absolute left-0 right-0 top-full z-30 mt-1 flex flex-col overflow-hidden rounded-[12px] border border-ms-border bg-ms-card shadow-xl">
      {results.length > 0 && (<p className="border-b border-ms-border px-3 py-1.5 text-[11px] font-semibold text-ms-muted">
        {q.trim() ? `${results.length} résultat${results.length > 1 ? "s" : ""}` : `${results.length} joueur${results.length > 1 ? "s" : ""}`}
      </p>)}
      {/* Liste qui défile : environ 4 joueurs visibles, le reste au défilement */}
      <div className="ms-scrollbar max-h-48 overflow-y-auto overscroll-contain p-1">
        {results.length === 0
          ? <p className="px-3 py-2.5 text-xs text-ms-muted">{roster.length === 0 ? "Aucun joueur dans votre liste" : "Aucun joueur trouvé"}</p>
          : results.map((p) => (<button key={p.id} type="button" onClick={() => pick(p)} className="flex w-full items-center gap-2.5 rounded-[9px] px-2 py-1.5 text-left transition hover:bg-ms-bg">
              <PlayerAvatar player={p} size="size-8 text-xs" />
              <span className="min-w-0 flex-1"><span className="block truncate text-[13px] font-semibold text-ms-text">{playerName(p)}</span><span className="block truncate text-[11px] text-ms-muted">{p.email}</span></span>
            </button>))}
      </div>
      {/* « Nouveau joueur » reste toujours visible en bas, sans défiler */}
      <button type="button" onClick={() => { setCreating(newInitial()); setOpen(false) }} className="flex w-full items-center gap-2 border-t border-ms-border px-3 py-2.5 text-left text-[13px] font-semibold text-ms-cyan transition hover:bg-ms-cyan/10">
        <UserPlus className="size-4" />{q.trim() ? `Nouveau joueur « ${q.trim()} »` : "Nouveau joueur"}
      </button>
    </div>)}
    <FieldError message={error} />
    <PlayerFormDialog open={creating !== null} initial={creating ?? undefined} onClose={() => setCreating(null)} onSaved={(p) => { setCreating(null); onCreated(p); pick(p) }} />
  </div>)
}

function TeamCard({ side, team, errors, prefix, roster, taken, onCreated, onChange }: { side: "A" | "B"; team: TeamDraft; errors: Errors; prefix: "teamA" | "teamB"; roster: OrganizerPlayer[]; taken: string[]; onCreated: (p: OrganizerPlayer) => void; onChange: (t: TeamDraft) => void }) {
  const setPlayer = (i: 0 | 1, p: PlayerDraft) => { const players = [...team.players] as [PlayerDraft, PlayerDraft]; players[i] = p; onChange({ ...team, players }) }
  return (<fieldset className="min-w-0 rounded-[16px] border p-4" style={{ borderColor: side === "A" ? "rgba(34,211,238,.35)" : "rgba(245,158,11,.35)" }}>
    <div className="mb-3 flex items-center gap-2"><span className="size-2 rounded-full"  /><span className="text-[11px] font-bold tracking-[0.14em]">{`ÉQUIPE ${side}`}</span></div>
    <TextField label="Nom de l'équipe" value={team.name} placeholder={side === "A" ? "Ex : Duo Étoile" : "Ex : King City Aces"} onChange={(name) => onChange({ ...team, name })} error={errors[`${prefix}.name`]} />
    {([0, 1] as const).map((i) => { const k = `${prefix}.${i}`
      return (<div key={i} className="mt-4 space-y-2"><p className="text-xs font-semibold text-ms-text">{`Joueur ${i + 1} `}<span className="text-ms-red">*</span></p>
        <PlayerPicker label={`Équipe ${side}, joueur ${i + 1}`} value={team.players[i]} roster={roster} taken={taken} error={errors[`${k}.email`]} onChange={(p) => setPlayer(i, p)} onCreated={onCreated} />
      </div>) })}
  </fieldset>)
}

const teamDraftOf = (t: Team): TeamDraft => ({
  name: t.name,
  players: [0, 1].map((i) => ({ firstName: t.players[i]?.firstName ?? "", lastName: t.players[i]?.lastName ?? "", email: t.players[i]?.email ?? "" })) as [PlayerDraft, PlayerDraft],
})
function initialDraft(matches: Match[], courts: string[], prefill?: Prefill, editing?: Match | null): MatchDraft {
  if (editing) {
    return { date: editing.date, start: editing.start, court: editing.court, launchMode: editing.launchMode, aiRequested: !!editing.aiRequested,
      teamA: teamDraftOf(editing.teamA), teamB: teamDraftOf(editing.teamB) }
  }
  const date = prefill?.date ?? toISODate(new Date())
  const court = prefill?.court && courts.includes(prefill.court) ? prefill.court : (courts[0] ?? "")
  const start = prefill?.start ?? firstBookable(matches, date, court) ?? DAY_START
  const teamA: TeamDraft = prefill?.player ? { name: "", players: [{ ...prefill.player }, emptyPlayer()] } : emptyTeam()
  return { date, start, court, launchMode: "auto", aiRequested: false, teamA, teamB: emptyTeam() }
}
function validate(d: MatchDraft, matches: Match[], courts: string[], original?: Match | null): Errors {
  const e: Errors = {}
  const unchangedSlot = !!original && original.date === d.date && original.start === d.start && original.court === d.court
  if (!courts.includes(d.court)) e.court = "Choisissez un terrain"
  else if (!unchangedSlot && !isBookable(matches, d.date, d.court, d.start)) e.court = `${d.court} n'est pas disponible à ${fmtTime(d.start)}`
  const emails: { key: string; value: string }[] = []
  ;(["teamA", "teamB"] as const).forEach((tk) => {
    d[tk].players.forEach((p, i) => {
      const k = `${tk}.${i}`
      const em = p.email.trim().toLowerCase()
      if (!em) e[`${k}.email`] = "Choisissez un joueur"
      else if (!EMAIL_RE.test(em)) e[`${k}.email`] = "Email invalide"
      else emails.push({ key: `${k}.email`, value: em })
    })
  })
  emails.forEach((x, i) => { if (emails.some((o, j) => j !== i && o.value === x.value)) e[x.key] = "Email déjà utilisé" })
  return e
}

function MatchForm({ prefill, editing, matches: allMatches, courts, aiCourts, onClose, onSave }: { prefill?: Prefill; editing?: Match | null; matches: Match[]; courts: string[]; aiCourts: string[]; onClose: () => void; onSave: (m: Match) => void | Promise<void> }) {
  // en modification, le match lui-même ne bloque pas son propre créneau
  const matches = editing ? allMatches.filter((x) => x.id !== editing.id) : allMatches
  const [draft, setDraft] = useState<MatchDraft>(() => initialDraft(matches, courts, prefill, editing))
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)
  // répertoire des joueurs de l'organisateur (onglet « Joueurs »)
  const [roster, setRoster] = useState<OrganizerPlayer[]>([])
  useEffect(() => { organizerService.listPlayers().then(({ data }) => setRoster(data.players)).catch(() => setRoster([])) }, [])
  const addToRoster = (p: OrganizerPlayer) => setRoster((r) => (r.some((x) => x.id === p.id) ? r : [...r, p]))
  const taken = [...draft.teamA.players, ...draft.teamB.players].map((p) => p.email.trim().toLowerCase()).filter(Boolean)
  const update = (patch: Partial<MatchDraft>) => { const next = { ...draft, ...patch }; setDraft(next); if (submitted) setErrors(validate(next, matches, courts, editing)) }
  
  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault(); setSubmitted(true)
    const errs = validate(draft, matches, courts, editing); setErrors(errs)
    if (Object.keys(errs).length) { toast.error("Veuillez corriger les champs en rouge"); return }
    const mkP = (p: PlayerDraft): Player => ({ id: "p" + Math.random().toString(36).slice(2, 9), firstName: p.firstName.trim(), lastName: p.lastName.trim(), email: p.email.trim().toLowerCase(), phone: "", account: "invited" })
    const mkT = (t: TeamDraft): Team => ({ name: t.name.trim() || `${t.players[0].lastName} / ${t.players[1].lastName}`, players: [mkP(t.players[0]), mkP(t.players[1])] })
    const m: Match = { ...(editing ?? {}), id: editing?.id ?? "m" + Date.now(), date: draft.date, court: draft.court, start: draft.start, duration: DUR, phase: "Poules", status: "upcoming", launchMode: draft.launchMode, aiRequested: draft.aiRequested && aiCourts.includes(draft.court), video: true, recording: draft.launchMode === "auto" ? "on" : "off", recordingStart: draft.start, teamA: mkT(draft.teamA), teamB: mkT(draft.teamB), sets: [], history: [{ time: fmtTime(draft.start), label: "Match créé par le club" }] }
    setSaving(true)
    try { await onSave(m) } finally { setSaving(false) }
  }
  return (<form onSubmit={onSubmit} noValidate className="flex max-h-[88vh] min-h-0 w-full min-w-0 flex-col">
    <style>{KEYFRAMES}</style>
    <div className="flex min-w-0 items-start gap-3 border-b border-ms-border px-6 py-5">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ms-cyan/15 text-ms-cyan ring-1 ring-ms-cyan/40"><Plus className="size-5" strokeWidth={2.5} /></span>
      <div className="min-w-0 flex-1"><DialogTitle className="text-xl font-bold text-ms-text">{editing ? "Modifier le match" : "Ajouter un match"}</DialogTitle><DialogDescription className="mt-1 text-[13px] text-ms-sub">{editing ? "Changer le créneau, le terrain ou les joueurs" : "Programmer une rencontre sur un de vos terrains"}</DialogDescription></div>
    </div>
    <div className="ms-scrollbar min-h-0 min-w-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
      <SlotPicker draft={draft} matches={matches} courts={courts} aiCourts={aiCourts} errors={errors} update={update} />
      <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
        <TeamCard side="A" prefix="teamA" team={draft.teamA} errors={errors} roster={roster} taken={taken} onCreated={addToRoster} onChange={(teamA) => update({ teamA })} />
        <TeamCard side="B" prefix="teamB" team={draft.teamB} errors={errors} roster={roster} taken={taken} onCreated={addToRoster} onChange={(teamB) => update({ teamB })} />
      </div>
    </div>
    <div className="flex shrink-0 items-center justify-end gap-3 border-t border-ms-border px-6 py-4">
      <OutlineButton onClick={onClose}>Annuler</OutlineButton>
      <GradientButton type="submit" disabled={courts.length === 0 || saving}><Check className="size-4" strokeWidth={3} />{editing ? "Enregistrer les modifications" : "Enregistrer le match"}</GradientButton>
    </div>
  </form>)
}

export function AddMatchDialog({ open, prefill, editing = null, matches, courts, aiCourts = [], onClose, onSave }: { open: boolean; prefill?: Prefill; editing?: Match | null; matches: Match[]; courts: string[]; aiCourts?: string[]; onClose: () => void; onSave: (m: Match) => void | Promise<void> }) {
  return (<Dialog open={open} onOpenChange={(o) => !o && onClose()}>
    <DialogContent className="block w-[calc(100vw-2rem)] max-w-[860px] gap-0 overflow-hidden rounded-[20px] border-ms-border bg-ms-card p-0 text-ms-text sm:max-w-[860px]">
      {open && <MatchForm key={editing ? `edit-${editing.id}` : JSON.stringify(prefill ?? "new")} prefill={prefill} editing={editing} matches={matches} courts={courts} aiCourts={aiCourts} onClose={onClose} onSave={onSave} />}
    </DialogContent>
  </Dialog>)
}
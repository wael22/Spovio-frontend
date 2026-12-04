import { useCallback, useEffect, useRef, useState } from "react"
import Hls from "hls.js"
import {
  AlertTriangle, CalendarDays, Check, ChevronLeft, ChevronRight, Clock, Download, Film, Loader2, MapPin, MoreVertical,
  Pencil, Play, Plus, QrCode, Radio, RefreshCw, Search, Send, Share2, Sparkles, Trash2, Video, X, Zap,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { ShareVideoModal } from "@/components/dashboard/ShareVideoModal"
import { VideoPlayerModal } from "@/components/dashboard/VideoPlayerModal"
import { getVideoThumbnailUrl, organizerService, type DeliveryEntry, type OrganizerReplay, type ReplayVideo } from "@/lib/api"
import { getBunnyVideoUrl, getPreferredPlaybackUrl, getWorkingVideoUrl } from "@/lib/bunnyVideoHelper"
import type { Player, SetScore, Team } from "@/lib/tournament/types"
import { fmtDayShort, fmtTime, fullName } from "@/lib/tournament/utils"
import { Avatar, GradientButton } from "./shared"
import { toISODate } from "./DayStrip"
import { LiveShareDialog } from "./LiveShareDialog"
import { LivePreview } from "./MatchDetailsSheet"

type DateFilter = "all" | "today" | "yesterday" | "week" | "date"
type ReplayState = "recording" | "processing" | "ready" | "expired" | "none"

/* ---------- helpers ---------- */
const addDays = (iso: string, n: number) => { const [y, m, d] = iso.split("-").map(Number); return toISODate(new Date(y, m - 1, d + n)) }
const setsWon = (sets: SetScore[], which: 0 | 1) => sets.filter((s) => s[which] > s[1 - which]).length
const fmtDur = (sec?: number | null) => { if (!sec) return "--:--"; const m = Math.floor(sec / 60), s = Math.round(sec % 60); return m >= 60 ? `${Math.floor(m / 60)}h${String(m % 60).padStart(2, "0")}` : `${m}:${String(s).padStart(2, "0")}` }
const apiError = (e: unknown, fallback: string) => (e as { response?: { data?: { error?: string; message?: string } } })?.response?.data?.error ?? fallback
const isProcessing = (v: ReplayVideo) => ["pending", "uploading", "processing"].includes(v.processing_status ?? "")
const isReady = (v: ReplayVideo) => !v.is_expired && v.processing_status === "ready"

function replayState(r: OrganizerReplay): ReplayState {
  if (r.recording === "on" || r.recording === "starting") return "recording"
  if (r.videos.length === 0) return "none"
  if (r.videos.some(isReady)) return "ready"
  if (r.videos.some(isProcessing)) return "processing"
  return "expired"
}
const STATE_UI: Record<ReplayState, { label: string; cls: string }> = {
  recording: { label: "Enregistrement en cours", cls: "bg-ms-red/90 text-white" },
  processing: { label: "En traitement", cls: "bg-ms-amber/90 text-black" },
  ready: { label: "Prête", cls: "bg-[#22C55E]/90 text-white" },
  expired: { label: "Expirée", cls: "bg-black/70 text-ms-sub" },
  none: { label: "Vidéo en préparation", cls: "bg-black/70 text-ms-sub" },
}
const players = (r: OrganizerReplay) => [...r.teamA.players, ...r.teamB.players] as Player[]
const downloadUrl = (v: ReplayVideo) => (v.bunny_video_id ? getBunnyVideoUrl(v.bunny_video_id, "720p") : v.file_url || "")

/** Téléchargement réel du fichier .mp4 (et pas une simple ouverture dans un onglet) */
async function downloadVideo(v: ReplayVideo, name: string) {
  const file = `${name.replace(/[^\p{L}\p{N}_-]+/gu, "_")}${v.camera_index ? `_camera${v.camera_index}` : ""}.mp4`
  const save = (href: string) => { const a = document.createElement("a"); a.href = href; a.download = file; document.body.appendChild(a); a.click(); a.remove() }
  if (!v.bunny_video_id) { if (v.file_url) save(v.file_url); return }
  const id = toast.loading("Préparation du téléchargement…")
  try {
    const url = await getWorkingVideoUrl(v.bunny_video_id, "720p")
    const res = await fetch(url)
    if (!res.ok) throw new Error(String(res.status))
    const blobUrl = URL.createObjectURL(await res.blob())
    save(blobUrl); setTimeout(() => URL.revokeObjectURL(blobUrl), 4000)
    toast.success("Téléchargement terminé", { id })
  } catch {
    toast.info("Ouverture de la vidéo dans un nouvel onglet…", { id })
    window.open(downloadUrl(v), "_blank", "noopener")
  }
}
const mainVideo = (r: OrganizerReplay) => r.videos.find(isReady) ?? r.videos[0]
const deliveryOf = (r: OrganizerReplay, p: Player): DeliveryEntry | undefined => r.delivery?.[p.email.toLowerCase()]
const isServed = (r: OrganizerReplay, p: Player) => ["sent", "created"].includes(deliveryOf(r, p)?.status ?? "") || r.sharedWith.includes(p.email.toLowerCase())
type Meta = { autoSend: boolean; mailMode: string }

/* ---------- carte ---------- */
function ScoreChips({ sets, which, side }: { sets: SetScore[]; which: 0 | 1; side: "A" | "B" }) {
  return (<div className="flex shrink-0 gap-1">{sets.map((s, i) => {
    const won = s[which] > s[1 - which]
    return <span key={i} className={cn("flex size-6 items-center justify-center rounded-md font-mono text-[12px] font-bold",
      won ? (side === "A" ? "bg-ms-cyan/15 text-ms-cyan" : "bg-ms-amber/15 text-[#FBBF24]") : "bg-ms-bg text-ms-muted")}>{s[which]}</span>
  })}</div>)
}
function TeamLine({ team, side, sets, which, winner }: { team: Team; side: "A" | "B"; sets: SetScore[]; which: 0 | 1; winner: boolean }) {
  return (<div className="flex min-w-0 items-center gap-2">
    <div className="flex shrink-0 -space-x-1.5">{team.players.map((p) => <Avatar key={p.id} player={p} side={side} size={22} />)}</div>
    <span className={cn("min-w-0 flex-1 truncate text-[13px]", winner ? "font-bold text-ms-text" : "font-medium text-ms-sub")}>{team.name || team.players.map(fullName).join(" / ")}</span>
    <ScoreChips sets={sets} which={which} side={side} />
  </div>)
}

function ReplayCard({ r, onOpen, onShare, onEdit, onDelete }: { r: OrganizerReplay; onOpen: () => void; onShare: () => void; onEdit: () => void; onDelete: () => void }) {
  const state = replayState(r)
  const main = mainVideo(r)
  const thumb = main && state === "ready" ? getVideoThumbnailUrl(main, "") : ""
  const [imgOk, setImgOk] = useState(true)
  const aWins = setsWon(r.sets, 0) > setsWon(r.sets, 1)
  const sentCount = players(r).filter((p) => isServed(r, p)).length
  const canPlay = state === "ready"
  const canShare = state === "ready" || state === "processing" || state === "recording"   // live pendant le match, vidéo ensuite
  return (<div className="group flex min-w-0 flex-col overflow-hidden rounded-[18px] border border-ms-border bg-ms-card transition duration-200 hover:-translate-y-1 hover:border-ms-cyan/50 hover:shadow-[0_14px_34px_-14px_rgba(34,211,238,.4)]">
    {/* vignette */}
    <div className="relative aspect-video w-full overflow-hidden bg-ms-bg">
      <button type="button" onClick={onOpen} className="absolute inset-0 z-0" aria-label="Ouvrir le replay">
        {state === "recording" && r.liveUrl ? (
          <iframe src={r.liveUrl} title="Direct" tabIndex={-1} allow="autoplay" className="pointer-events-none size-full border-none" />
        ) : thumb && imgOk ? (
          <img src={thumb} alt="" loading="lazy" onError={() => setImgOk(false)} className="size-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <span className="flex size-full items-center justify-center bg-[radial-gradient(circle_at_30%_20%,rgba(34,211,238,.18),transparent_60%),radial-gradient(circle_at_80%_90%,rgba(245,158,11,.14),transparent_55%)]">
            <Film className="size-9 text-ms-muted" />
          </span>
        )}
        {canPlay && (
          <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition group-hover:bg-black/30">
            <span className="flex size-14 scale-90 items-center justify-center rounded-full bg-ms-cyan/90 text-white opacity-0 shadow-lg transition duration-200 group-hover:scale-100 group-hover:opacity-100">
              <Play className="ml-1 size-6 fill-current" />
            </span>
          </span>
        )}
      </button>
      <span className={cn("pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur", STATE_UI[state].cls)}>
        {state === "recording" && <span className="size-1.5 animate-pulse rounded-full bg-white" />}
        {state === "processing" && <Loader2 className="size-3 animate-spin" />}
        {STATE_UI[state].label}
      </span>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button type="button" aria-label="Actions" className="absolute right-3 top-3 z-10 flex size-8 items-center justify-center rounded-[10px] bg-black/55 text-white backdrop-blur transition hover:bg-black/75"><MoreVertical className="size-4" /></button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 border-ms-border bg-ms-card text-ms-text">
          <DropdownMenuItem disabled={!canPlay} onClick={onOpen}><Play className="mr-2 size-4" />Lire</DropdownMenuItem>
          <DropdownMenuItem disabled={!canShare} onClick={onShare}><Share2 className="mr-2 size-4" />Partager</DropdownMenuItem>
          <DropdownMenuSeparator className="bg-ms-border" />
          {r.videos.length > 1 ? (
            <DropdownMenuSub>
              <DropdownMenuSubTrigger disabled={!canPlay}><Download className="mr-2 size-4" />Télécharger</DropdownMenuSubTrigger>
              <DropdownMenuSubContent>
                {r.videos.map((v, i) => {
                  const multi = new Set(r.videos.map((x) => x.part ?? 1)).size > 1      // match déplacé sur un autre terrain
                  const label = `${multi ? `Partie ${v.part ?? 1} · ` : ""}Caméra ${v.camera_index ?? i + 1}`
                  return (<DropdownMenuItem key={v.id} disabled={!downloadUrl(v)}
                    onClick={() => downloadVideo(v, `${r.teamA.name}_vs_${r.teamB.name}_${label.replace(/[ ·]+/g, "_")}`)}>{label}</DropdownMenuItem>)
                })}
              </DropdownMenuSubContent>
            </DropdownMenuSub>
          ) : (
            <DropdownMenuItem disabled={!canPlay || !main} onClick={() => main && downloadVideo(main, `${r.teamA.name}_vs_${r.teamB.name}`)}><Download className="mr-2 size-4" />Télécharger</DropdownMenuItem>
          )}
          <DropdownMenuItem disabled={state === "recording"} onClick={onEdit}><Pencil className="mr-2 size-4" />Modifier</DropdownMenuItem>
          <DropdownMenuSeparator className="bg-ms-border" />
          <DropdownMenuItem disabled={state === "recording"} onClick={onDelete} className="text-ms-red focus:text-ms-red"><Trash2 className="mr-2 size-4" />Supprimer</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      {main?.duration ? <span className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-black/65 px-2 py-0.5 font-mono text-[12px] font-semibold text-white"><Clock className="size-3" />{fmtDur(main.duration)}</span> : null}
      {r.videos.length > 1 && <span className="pointer-events-none absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full bg-ms-cyan/20 px-2 py-0.5 text-[11px] font-bold text-ms-cyan ring-1 ring-ms-cyan/40 backdrop-blur"><Video className="size-3" />{`${r.videos.length} angles`}</span>}
    </div>

    {/* infos */}
    <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 flex-col gap-2 p-4 text-left">
      <TeamLine team={r.teamA} side="A" sets={r.sets} which={0} winner={aWins && r.sets.length > 0} />
      <TeamLine team={r.teamB} side="B" sets={r.sets} which={1} winner={!aWins && r.sets.length > 0} />
      <div className="mt-1 flex min-w-0 items-center gap-2 border-t border-ms-border pt-3 text-[12px] text-ms-sub">
        <span className="truncate">{`${fmtDayShort(r.date)} · ${fmtTime(r.start)}`}</span>
        <span className="inline-flex min-w-0 items-center gap-1 truncate"><MapPin className="size-3 shrink-0" />{r.court}</span>
        <span className={cn("ml-auto inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold",
          sentCount === 4 ? "bg-[#22C55E]/15 text-[#4ADE80]" : "bg-ms-bg text-ms-muted ring-1 ring-ms-border")}>
          <Send className="size-3" />{`${sentCount}/4`}
        </span>
      </div>
    </button>
  </div>)
}

/* ---------- lecteur (HLS Bunny, repli MP4) ---------- */
function ReplayPlayer({ video }: { video: ReplayVideo }) {
  const ref = useRef<HTMLVideoElement>(null)
  const ready = isReady(video)
  // dépendances en texte : un rafraîchissement de la liste ne relance pas la lecture
  const url = ready ? getPreferredPlaybackUrl(video) || video.file_url || "" : ""
  const mp4 = video.file_url?.includes(".mp4") ? video.file_url : video.bunny_video_id ? getBunnyVideoUrl(video.bunny_video_id, "720p") : ""
  useEffect(() => {
    const el = ref.current
    if (!el || !url) return
    let hls: Hls | null = null
    if (url.includes(".m3u8") && Hls.isSupported()) {
      hls = new Hls({ maxBufferLength: 30 })
      hls.loadSource(url); hls.attachMedia(el)
      hls.on(Hls.Events.ERROR, (_e, data) => { if (data.fatal && mp4) { hls?.destroy(); hls = null; el.src = mp4 } })
    } else {
      el.src = url
    }
    return () => { hls?.destroy(); el.removeAttribute("src"); el.load() }
  }, [url, mp4])

  if (!ready) {
    return (<div className="flex aspect-video w-full flex-col items-center justify-center gap-2 bg-ms-bg text-center">
      {isProcessing(video) ? <Loader2 className="size-7 animate-spin text-ms-cyan" /> : <Film className="size-7 text-ms-muted" />}
      <p className="text-sm font-semibold text-ms-text">{isProcessing(video) ? "Vidéo en cours de traitement" : "Vidéo expirée"}</p>
      <p className="text-xs text-ms-sub">{isProcessing(video) ? "Elle sera disponible dans quelques minutes." : "Le fichier n'est plus disponible."}</p>
    </div>)
  }
  return <video ref={ref} controls playsInline preload="metadata" className="aspect-video w-full bg-black" />
}

/* ---------- envoi aux joueurs (automatique, lecture seule) ---------- */
function SendToPlayers({ r, meta }: { r: OrganizerReplay; meta: Meta }) {
  const main = mainVideo(r)
  const ready = !!main && isReady(main) && !r.videos.some(isProcessing)
  const list = players(r)
  const received = list.filter((p) => isServed(r, p)).length

  return (<div className="space-y-2">
    <div className="flex items-center justify-between">
      <p className="text-[11px] font-bold tracking-[0.14em] text-ms-sub">ENVOI AUX JOUEURS</p>
      <span className="text-[11px] text-ms-muted">{`${received}/${list.length} reçu${received > 1 ? "s" : ""}`}</span>
    </div>
    {meta.autoSend && received < list.length && (
      <div className="flex items-start gap-2 rounded-[12px] bg-ms-cyan/10 px-3 py-2 text-[12px] leading-4 text-ms-cyan ring-1 ring-ms-cyan/25">
        <Zap className="mt-px size-3.5 shrink-0" />
        <span>{ready ? "Envoi automatique en cours (quelques minutes)…" : "La vidéo sera envoyée automatiquement aux joueurs dès qu'elle sera prête."}</span>
      </div>
    )}
    <div className="space-y-1.5">
      {list.map((p, i) => {
        const entry = deliveryOf(r, p)
        const mailFailed = entry?.mail === "failed"
        const served = isServed(r, p) && !mailFailed
        const failed = entry?.status === "error" || mailFailed
        const retrying = failed && (entry?.tries ?? 1) < 3
        return (<div key={p.id} className="flex min-w-0 items-center gap-2.5 rounded-[12px] border border-ms-border bg-ms-bg px-2.5 py-2">
          <Avatar player={p} side={i < 2 ? "A" : "B"} size={28} />
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13px] font-semibold text-ms-text">{fullName(p).trim() || p.email}</p>
            <p className="truncate text-[11px] text-ms-muted">{p.email}</p>
          </div>
          {served ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#22C55E]/15 px-2 py-1 text-[11px] font-bold text-[#4ADE80]"><Check className="size-3" />Reçue</span>
          ) : failed ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ms-red/15 px-2 py-1 text-[11px] font-bold text-ms-red"><AlertTriangle className="size-3" />{retrying ? "Nouvel essai…" : "Échec email"}</span>
          ) : (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-ms-card px-2 py-1 text-[11px] font-bold text-ms-muted ring-1 ring-ms-border"><Clock className="size-3" />En attente</span>
          )}
        </div>)
      })}
    </div>
  </div>)
}

/* ---------- fiche replay ---------- */
function ReplayView({ r, meta, onUpdated, onShareLink, onShareLive }: { r: OrganizerReplay; meta: Meta; onUpdated: (r: OrganizerReplay) => void; onShareLink: (v: ReplayVideo) => void; onShareLive: () => void }) {
  const recording = replayState(r) === "recording"
  const [angle, setAngle] = useState(0)
  const video = r.videos[angle] ?? r.videos[0]
  const aWins = setsWon(r.sets, 0) > setsWon(r.sets, 1)
  const multiPart = new Set(r.videos.map((v) => v.part ?? 1)).size > 1      // match déplacé sur un autre terrain
  const ready = !!video && isReady(video)
  const canShare = ready || (!!video && isProcessing(video))
  const [aiOpen, setAiOpen] = useState(false)
  const ai = video?.ai_analytics_requested ? (video.ai_status && video.ai_status !== "none" ? video.ai_status : "pending") : null
  const btn = "inline-flex h-10 items-center gap-2 rounded-[11px] border border-ms-border bg-ms-bg px-3.5 text-[13px] font-semibold text-ms-text transition hover:border-ms-cyan/50 hover:text-ms-cyan disabled:pointer-events-none disabled:opacity-40"

  return (<div className="min-w-0">
    {/* en-tête : titre sur toute la largeur, puis onglets (défilables) + actions */}
    <div className="space-y-3 border-b border-ms-border px-5 py-4 pr-12">
      <div className="min-w-0">
        <DialogTitle className="truncate text-lg font-bold text-ms-text">{`${r.teamA.name} vs ${r.teamB.name}`}</DialogTitle>
        <DialogDescription className="mt-0.5 truncate text-[13px] text-ms-sub">
          {`${video?.part_court || r.court} · ${fmtDayShort(r.date)} · ${fmtTime(r.start)}${video?.duration ? ` · ${fmtDur(video.duration)}` : ""}${multiPart ? ` · Partie ${video?.part ?? 1}` : ""}`}
        </DialogDescription>
      </div>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {r.videos.length > 1 && (
          <div className="ms-scrollbar flex min-w-0 max-w-full gap-1 overflow-x-auto rounded-[12px] border border-ms-border bg-ms-bg p-1">
            {r.videos.map((v, i) => (
              <button key={v.id} type="button" onClick={() => setAngle(i)}
                className={cn("inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-[9px] px-3 text-[13px] font-semibold transition", i === angle ? "bg-gradient-to-r from-ms-sky to-ms-cyan text-white" : "text-ms-sub hover:text-ms-text")}>
                <Video className="size-3.5" />{multiPart ? `P${v.part ?? 1} · ${v.part_court ?? ""} · Cam ${v.camera_index ?? 1}` : `Caméra ${v.camera_index ?? i + 1}`}
              </button>
            ))}
          </div>
        )}
        <div className="ml-auto flex shrink-0 gap-2">
          {recording
            ? <button type="button" onClick={onShareLive} className={cn(btn, "border-ms-red/40 text-ms-red hover:border-ms-red hover:text-ms-red")}><Radio className="size-4" />Partager le live</button>
            : <button type="button" disabled={!canShare} onClick={() => video && onShareLink(video)} className={btn}><QrCode className="size-4" />Lien & QR</button>}
          <button type="button" disabled={!ready} onClick={() => video && downloadVideo(video, `${r.teamA.name}_vs_${r.teamB.name}`)} className={btn}>
            <Download className="size-4" />{r.videos.length > 1 ? `Télécharger cam ${video?.camera_index ?? angle + 1}` : "Télécharger"}
          </button>
        </div>
      </div>
    </div>

    <div className="grid min-w-0 gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div className="min-w-0 space-y-4">
        <div className="overflow-hidden rounded-[16px] border border-ms-border bg-black">
          {recording ? <ReplayLive r={r} /> : video ? <ReplayPlayer key={video.id} video={video} /> : (
            <div className="flex aspect-video items-center justify-center bg-ms-bg text-sm text-ms-sub">Vidéo en préparation…</div>
          )}
        </div>
        <div className="space-y-2 rounded-[14px] border border-ms-border bg-ms-bg p-3">
          <TeamLine team={r.teamA} side="A" sets={r.sets} which={0} winner={aWins && r.sets.length > 0} />
          <TeamLine team={r.teamB} side="B" sets={r.sets} which={1} winner={!aWins && r.sets.length > 0} />
        </div>
      </div>

      <div className="min-w-0 space-y-4">
        <SendToPlayers r={r} meta={meta} />
        {ai && (<>
          <div className="rounded-[14px] p-[1px]" style={{ background: "linear-gradient(135deg, rgba(34,211,238,.55), rgba(139,92,246,.55))" }}>
            <div className="space-y-2 rounded-[13px] bg-ms-card p-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="size-4 text-[#A78BFA]" />
                  <p className="text-sm font-bold text-ms-text">Analyse IA</p>
                </div>
                <span className={cn("rounded-full px-2 py-0.5 text-[11px] font-semibold",
                  ai === "completed" ? "bg-purple-500/15 text-[#A78BFA]" : ai === "failed" ? "bg-red-500/15 text-red-400" : "bg-amber-500/15 text-amber-400")}>
                  {ai === "completed" ? "Prête" : ai === "failed" ? "Échec" : "En cours"}
                </span>
              </div>
              <p className="text-xs leading-5 text-ms-sub">
                {ai === "completed" ? "Services et échanges détectés. Les 4 joueurs la retrouvent dans leur vidéo."
                  : ai === "failed" ? "L'analyse n'a pas pu être réalisée pour ce match."
                  : "L'analyse est en cours. Elle apparaîtra ici et chez les joueurs dès qu'elle sera prête."}
              </p>
              {ai === "completed" && (
                <button type="button" onClick={() => setAiOpen(true)} className={cn(btn, "w-full justify-center")}>
                  <Sparkles className="size-4" />Voir l'analyse IA
                </button>
              )}
            </div>
          </div>
          {video && aiOpen && <VideoPlayerModal isOpen={aiOpen} onClose={() => setAiOpen(false)} video={video} />}
        </>)}
      </div>
    </div>
  </div>)
}

/** Direct du match dans Replays (flux du terrain, sinon image toutes les 3 s). */
function ReplayLive({ r }: { r: OrganizerReplay }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const s = r.recStartedAt ? Math.max(0, Math.floor((now - r.recStartedAt) / 1000)) : 0
  const p = (n: number) => String(n).padStart(2, "0")
  const elapsed = Math.floor(s / 3600) ? `${Math.floor(s / 3600)}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}` : `${p(Math.floor(s / 60))}:${p(s % 60)}`
  return <LivePreview matchId={r.id} elapsed={elapsed} liveUrl={r.liveUrl} />
}

/* ---------- modifier (équipes, joueurs, score) ---------- */
type PDraft = { first_name: string; last_name: string; email: string }
type TDraft = { name: string; players: [PDraft, PDraft] }
const teamDraft = (t: Team): TDraft => ({ name: t.name, players: [0, 1].map((i) => ({ first_name: t.players[i]?.firstName ?? "", last_name: t.players[i]?.lastName ?? "", email: t.players[i]?.email ?? "" })) as [PDraft, PDraft] })
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

function EditReplayDialog({ r, onClose, onSaved }: { r: OrganizerReplay | null; onClose: () => void; onSaved: (r: OrganizerReplay) => void }) {
  const [a, setA] = useState<TDraft | null>(null)
  const [b, setB] = useState<TDraft | null>(null)
  const [sets, setSets] = useState<SetScore[]>([])
  const [saving, setSaving] = useState(false)
  useEffect(() => { if (r) { setA(teamDraft(r.teamA)); setB(teamDraft(r.teamB)); setSets(r.sets.map((x) => [x[0], x[1]] as SetScore)) } }, [r])
  if (!r || !a || !b) return null

  const input = "h-9 w-full min-w-0 rounded-[9px] border border-ms-border bg-ms-bg px-2.5 text-[13px] text-ms-text outline-none transition placeholder:text-ms-muted focus:border-ms-cyan focus:ring-2 focus:ring-ms-cyan/20"
  const emails = [...a.players, ...b.players].map((p) => p.email.trim().toLowerCase())
  const invalid = emails.some((e) => !EMAIL_RE.test(e)) || new Set(emails).size !== emails.length
  const setPlayer = (side: "A" | "B", i: 0 | 1, patch: Partial<PDraft>) => {
    const t = side === "A" ? a : b
    const players = [...t.players] as [PDraft, PDraft]; players[i] = { ...players[i], ...patch }
    ;(side === "A" ? setA : setB)({ ...t, players })
  }
  const setScore = (i: number, k: 0 | 1, v: string) => setSets((s) => s.map((x, j) => (j === i ? ((k === 0 ? [Math.max(0, Math.min(99, Number(v) || 0)), x[1]] : [x[0], Math.max(0, Math.min(99, Number(v) || 0))]) as SetScore) : x)))
  const save = async () => {
    setSaving(true)
    try {
      const clean = (t: TDraft) => ({ name: t.name.trim(), players: t.players.map((p) => ({ first_name: p.first_name.trim(), last_name: p.last_name.trim(), email: p.email.trim().toLowerCase() })) })
      const { data } = await organizerService.updateMatch(r.id, { team_a: clean(a), team_b: clean(b), sets })
      onSaved({ ...r, ...data.match })
      toast.success("Replay modifié")
      onClose()
    } catch (e) {
      toast.error(apiError(e, "Modification impossible"))
    } finally {
      setSaving(false)
    }
  }
  // fonction (et non composant) : sinon les champs perdent le focus à chaque frappe
  const teamBlock = (side: "A" | "B", t: TDraft, setT: (t: TDraft) => void) => (
    <fieldset className="min-w-0 space-y-2 rounded-[14px] border p-3" style={{ borderColor: side === "A" ? "rgba(34,211,238,.35)" : "rgba(245,158,11,.35)" }}>
      <p className="text-[11px] font-bold tracking-[0.14em]" style={{ color: side === "A" ? "#22D3EE" : "#F59E0B" }}>{`ÉQUIPE ${side}`}</p>
      <input className={input} value={t.name} onChange={(e) => setT({ ...t, name: e.target.value })} placeholder="Nom de l'équipe" />
      {([0, 1] as const).map((i) => (<div key={i} className="space-y-1.5 pt-1">
        <div className="grid grid-cols-2 gap-1.5">
          <input className={input} value={t.players[i].first_name} onChange={(e) => setPlayer(side, i, { first_name: e.target.value })} placeholder="Prénom" />
          <input className={input} value={t.players[i].last_name} onChange={(e) => setPlayer(side, i, { last_name: e.target.value })} placeholder="Nom" />
        </div>
        <input className={cn(input, !EMAIL_RE.test(t.players[i].email.trim()) && "border-ms-red/70")} type="email" value={t.players[i].email} onChange={(e) => setPlayer(side, i, { email: e.target.value })} placeholder="Email" />
      </div>))}
    </fieldset>
  )

  return (<Dialog open onOpenChange={(o) => !o && onClose()}>
    <DialogContent className="ms-scrollbar block max-h-[90vh] w-[calc(100vw-2rem)] max-w-[760px] overflow-y-auto rounded-[20px] border-ms-border bg-ms-card p-0 text-ms-text sm:max-w-[760px]">
      <div className="border-b border-ms-border px-5 py-4">
        <DialogTitle className="text-lg font-bold">Modifier le replay</DialogTitle>
        <DialogDescription className="mt-0.5 text-[13px] text-ms-sub">Équipes, joueurs et score. Un joueur ajouté ou un email corrigé recevra la vidéo automatiquement.</DialogDescription>
      </div>
      <div className="space-y-4 p-5">
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          {teamBlock("A", a, setA)}
          {teamBlock("B", b, setB)}
        </div>
        <div>
          <p className="mb-2 text-[11px] font-bold tracking-[0.14em] text-ms-sub">SCORE</p>
          <div className="ms-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            {sets.map((x, i) => (<div key={i} className="flex shrink-0 items-center gap-1 rounded-[10px] border border-ms-border bg-ms-bg p-1.5">
              <span className="px-1 text-[10px] font-bold text-ms-muted">{`S${i + 1}`}</span>
              <input inputMode="numeric" value={x[0]} onChange={(e) => setScore(i, 0, e.target.value)} className="h-8 w-9 rounded-md bg-ms-card text-center font-mono text-sm font-bold text-ms-cyan outline-none" />
              <span className="text-ms-muted">-</span>
              <input inputMode="numeric" value={x[1]} onChange={(e) => setScore(i, 1, e.target.value)} className="h-8 w-9 rounded-md bg-ms-card text-center font-mono text-sm font-bold text-[#FBBF24] outline-none" />
              <button type="button" aria-label="Retirer le set" onClick={() => setSets((s) => s.filter((_, j) => j !== i))} className="flex size-6 items-center justify-center rounded-md text-ms-muted hover:text-ms-red"><X className="size-3.5" /></button>
            </div>))}
            <button type="button" onClick={() => setSets((s) => [...s, [0, 0]])} className="inline-flex h-11 shrink-0 items-center gap-1 rounded-[10px] border border-dashed border-ms-border px-3 text-[12px] font-semibold text-ms-sub hover:border-ms-cyan/50 hover:text-ms-cyan"><Plus className="size-3.5" />Set</button>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 border-t border-ms-border px-5 py-4">
        <button type="button" onClick={onClose} className="h-10 rounded-[11px] border border-ms-border px-4 text-sm font-semibold text-ms-text hover:bg-ms-bg">Annuler</button>
        <GradientButton type="button" disabled={saving || invalid} onClick={save}>{saving ? <Loader2 className="size-4 animate-spin" /> : <Check className="size-4" />}Enregistrer</GradientButton>
      </div>
    </DialogContent>
  </Dialog>)
}

/* ---------- supprimer ---------- */
function DeleteReplayDialog({ r, onClose, onDeleted }: { r: OrganizerReplay | null; onClose: () => void; onDeleted: (id: string) => void }) {
  const [busy, setBusy] = useState(false)
  if (!r) return null
  const served = players(r).filter((p) => isServed(r, p)).length
  const submit = async () => {
    setBusy(true)
    try {
      const { data } = await organizerService.deleteReplay(r.id)
      toast.success("Replay supprimé", { description: `${data.deleted_videos} vidéo(s) supprimée(s)` })
      onDeleted(r.id)
      onClose()
    } catch (e) {
      toast.error(apiError(e, "Suppression impossible"))
    } finally {
      setBusy(false)
    }
  }
  return (<Dialog open onOpenChange={(o) => !o && onClose()}>
    <DialogContent className="w-[calc(100vw-2rem)] max-w-[440px] rounded-[20px] border-ms-border bg-ms-card p-5 text-ms-text">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-ms-red/15 text-ms-red ring-1 ring-ms-red/30"><Trash2 className="size-5" /></span>
        <div className="min-w-0">
          <DialogTitle className="text-lg font-bold">Supprimer ce replay ?</DialogTitle>
          <DialogDescription className="mt-1 text-[13px] leading-5 text-ms-sub">
            {`${r.teamA.name} vs ${r.teamB.name} · ${r.videos.length} vidéo${r.videos.length > 1 ? "s" : ""}. `}
            {served > 0 ? `Les ${served} joueur${served > 1 ? "s" : ""} qui l'ont reçue ne la verront plus. ` : ""}
            Le match reste dans le Planning. Action irréversible.
          </DialogDescription>
        </div>
      </div>
      <div className="mt-5 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="h-10 rounded-[11px] border border-ms-border px-4 text-sm font-semibold text-ms-text hover:bg-ms-bg">Annuler</button>
        <button type="button" disabled={busy} onClick={submit} className="inline-flex h-10 items-center gap-2 rounded-[11px] bg-ms-red px-4 text-sm font-bold text-white transition hover:brightness-110 disabled:opacity-50">
          {busy ? <Loader2 className="size-4 animate-spin" /> : <Trash2 className="size-4" />}Supprimer
        </button>
      </div>
    </DialogContent>
  </Dialog>)
}

/* ---------- pagination ---------- */
function Pagination({ page, pages, total, perPage, onPage }: { page: number; pages: number; total: number; perPage: number; onPage: (p: number) => void }) {
  if (total === 0) return null
  const items: (number | "…")[] = []
  for (let p = 1; p <= pages; p++) {
    if (p === 1 || p === pages || Math.abs(p - page) <= 1) items.push(p)
    else if (items[items.length - 1] !== "…") items.push("…")
  }
  const from = (page - 1) * perPage + 1, to = Math.min(page * perPage, total)
  const nav = "flex h-9 items-center gap-1 rounded-[10px] border border-ms-border px-3 text-[13px] font-semibold text-ms-sub transition hover:border-ms-cyan/50 hover:text-ms-text disabled:pointer-events-none disabled:opacity-35"
  return (<div className="flex flex-wrap items-center justify-between gap-3 border-t border-ms-border pt-4">
    <span className="text-xs text-ms-muted">{`${from}–${to} sur ${total} replay${total > 1 ? "s" : ""}`}</span>
    <div className="flex items-center gap-1">
      <button type="button" onClick={() => onPage(page - 1)} disabled={page <= 1} className={nav}><ChevronLeft className="size-4" /><span className="hidden sm:inline">Précédent</span></button>
      {items.map((it, i) => it === "…" ? <span key={`e${i}`} className="px-1.5 text-ms-muted">…</span> : (
        <button key={it} type="button" onClick={() => onPage(it)}
          className={cn("size-9 rounded-[10px] text-[13px] font-semibold transition", it === page ? "bg-ms-cyan/15 text-ms-cyan ring-1 ring-ms-cyan/50" : "text-ms-sub hover:bg-ms-card hover:text-ms-text")}>{it}</button>
      ))}
      <button type="button" onClick={() => onPage(page + 1)} disabled={page >= pages} className={nav}><span className="hidden sm:inline">Suivant</span><ChevronRight className="size-4" /></button>
    </div>
  </div>)
}

function CardSkeleton() {
  return (<div className="overflow-hidden rounded-[18px] border border-ms-border bg-ms-card">
    <div className="aspect-video animate-pulse bg-ms-bg" />
    <div className="space-y-2 p-4"><div className="h-4 w-3/4 animate-pulse rounded bg-ms-bg" /><div className="h-4 w-2/3 animate-pulse rounded bg-ms-bg" /><div className="h-3 w-1/2 animate-pulse rounded bg-ms-bg" /></div>
  </div>)
}

/* ---------- page Replays ---------- */
export default function ReplaysBoard() {
  const [data, setData] = useState<{ replays: OrganizerReplay[]; total: number; pages: number; perPage: number }>({ replays: [], total: 0, pages: 1, perPage: 10 })
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState("")
  const [debounced, setDebounced] = useState("")
  const [filter, setFilter] = useState<DateFilter>("all")
  const [pickedDate, setPickedDate] = useState("")
  const [page, setPage] = useState(1)
  const [openId, setOpenId] = useState<string | null>(null)
  const [shareVideo, setShareVideo] = useState<{ id: number; title: string } | null>(null)
  const [liveShare, setLiveShare] = useState<OrganizerReplay | null>(null)
  const [editId, setEditId] = useState<string | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [meta, setMeta] = useState<Meta>({ autoSend: true, mailMode: "outbox" })
  const [courts, setCourts] = useState<{ id: number; name: string }[]>([])
  const [courtId, setCourtId] = useState<number | "">("")
  const topRef = useRef<HTMLDivElement>(null)
  const today = toISODate(new Date())

  useEffect(() => { organizerService.getMyCourts().then(({ data }) => setCourts(data.courts.map((c) => ({ id: c.id, name: c.name })))).catch(() => {}) }, [])
  useEffect(() => { const t = setTimeout(() => setDebounced(query.trim()), 400); return () => clearTimeout(t) }, [query])
  useEffect(() => { setPage(1) }, [debounced, filter, pickedDate, courtId])

  const range = (): { from?: string; to?: string } => {
    if (filter === "today") return { from: today, to: today }
    if (filter === "yesterday") { const y = addDays(today, -1); return { from: y, to: y } }
    if (filter === "week") return { from: addDays(today, -6), to: today }
    if (filter === "date" && pickedDate) return { from: pickedDate, to: pickedDate }
    return {}
  }

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true)
    try {
      const { data: res } = await organizerService.listReplays({ page, q: debounced || undefined, court_id: courtId || undefined, ...range() })
      if (!Array.isArray(res?.replays)) throw new Error("Réponse inattendue du serveur (route /api/organizer/replays absente ?)")
      setData({ replays: res.replays, total: res.total ?? 0, pages: res.pages ?? 1, perPage: res.per_page ?? 10 })
      setMeta({ autoSend: !!res.auto_send, mailMode: res.mail_mode ?? "outbox" })
    } catch (e) {
      if (!silent) toast.error(apiError(e, (e as Error)?.message || "Impossible de charger les replays"))
    } finally {
      if (!silent) setLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, debounced, filter, pickedDate, courtId])
  useEffect(() => { load() }, [load])

  // rafraîchit tout seul (60 s) tant qu'une vidéo est en cours d'enregistrement, de traitement ou d'envoi automatique
  const waiting = data.replays.some((r) => ["recording", "processing", "none"].includes(replayState(r))
    || (meta.autoSend && replayState(r) === "ready" && players(r).some((p) => !isServed(r, p)) && !Object.keys(r.delivery ?? {}).length))
  useEffect(() => {
    if (!waiting) return
    const t = setInterval(() => load(true), 60_000)
    return () => clearInterval(t)
  }, [waiting, load])

  const goPage = (p: number) => { setPage(Math.min(data.pages, Math.max(1, p))); topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }) }
  const upsert = (next: OrganizerReplay) => setData((d) => ({ ...d, replays: d.replays.map((r) => (r.id === next.id ? { ...r, ...next } : r)) }))
  const removeLocal = (id: string) => { setData((d) => ({ ...d, total: Math.max(0, d.total - 1), replays: d.replays.filter((r) => r.id !== id) })); if (openId === id) setOpenId(null); load(true) }
  const openReplay = data.replays.find((r) => r.id === openId) ?? null
  const openShare = (r: OrganizerReplay, v?: ReplayVideo) => {
    if (replayState(r) === "recording") { setLiveShare(r); return }
    const vid = v ?? mainVideo(r)
    if (!vid) return
    if (isProcessing(vid)) toast.info("Vidéo en traitement : elle sera visible dès qu'elle sera prête.", { duration: 3000 })
    setShareVideo({ id: vid.id, title: `${r.teamA.name} vs ${r.teamB.name}` })
  }
  const chip = (active: boolean) => cn("h-9 shrink-0 rounded-[10px] px-3 text-[13px] font-semibold transition", active ? "bg-ms-cyan/15 text-ms-cyan ring-1 ring-ms-cyan/50" : "text-ms-sub hover:bg-ms-card hover:text-ms-text")
  const QUICK: { key: DateFilter; label: string }[] = [{ key: "all", label: "Toutes" }, { key: "today", label: "Aujourd'hui" }, { key: "yesterday", label: "Hier" }, { key: "week", label: "7 jours" }]

  return (<div ref={topRef} className="flex scroll-mt-4 flex-col gap-4 rounded-[20px] border border-ms-border bg-ms-bg p-4 text-ms-text">
    {/* filtres : joueur / équipe, terrain, date */}
    <div className="flex flex-wrap items-center gap-2">
      <div className="flex h-10 min-w-[220px] flex-1 items-center gap-2 rounded-[10px] border border-ms-border bg-ms-card px-3 focus-within:border-ms-cyan focus-within:ring-2 focus-within:ring-ms-cyan/20">
        <Search className="size-4 shrink-0 text-ms-muted" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher un joueur ou une équipe…"
          className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-ms-text outline-none placeholder:text-ms-muted" />
      </div>
      <select value={courtId} onChange={(e) => setCourtId(e.target.value ? Number(e.target.value) : "")} aria-label="Terrain"
        className="h-10 shrink-0 rounded-[10px] border border-ms-border bg-ms-card px-3 text-[13px] font-semibold text-ms-text outline-none focus:border-ms-cyan">
        <option value="">Tous les terrains</option>
        {courts.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select>
      <div className="ms-scrollbar flex max-w-full items-center gap-1 overflow-x-auto">
        {QUICK.map((q) => <button key={q.key} type="button" onClick={() => { setFilter(q.key); setPickedDate("") }} className={chip(filter === q.key)}>{q.label}</button>)}
        <label className={cn(chip(filter === "date"), "flex cursor-pointer items-center gap-2")}>
          <CalendarDays className="size-4" />
          <input type="date" value={pickedDate} max={today} onChange={(e) => { setPickedDate(e.target.value); setFilter(e.target.value ? "date" : "all") }}
            onClick={(e) => { try { (e.currentTarget as HTMLInputElement).showPicker?.() } catch { /* navigateur sans showPicker */ } }}
            className="w-[130px] cursor-pointer bg-transparent text-[13px] font-semibold outline-none [color-scheme:dark]" />
        </label>
        <button type="button" onClick={() => load()} title="Actualiser" className="flex size-9 shrink-0 items-center justify-center rounded-[10px] text-ms-sub transition hover:bg-ms-card hover:text-ms-text">
          <RefreshCw className={cn("size-4", loading && "animate-spin")} />
        </button>
      </div>
    </div>

    {/* grille */}
    {loading && data.replays.length === 0 ? (
      <div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 3 }, (_, i) => <CardSkeleton key={i} />)}</div>
    ) : data.replays.length === 0 ? (
      <div className="flex flex-col items-center gap-2 py-16 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-ms-card text-ms-muted"><Film className="size-5" /></span>
        <p className="font-semibold text-ms-text">Aucun replay</p>
        <p className="max-w-sm text-xs text-ms-sub">{debounced || filter !== "all" || courtId ? "Essayez une autre date, un autre terrain ou une autre recherche." : "Les vidéos des matchs enregistrés depuis le Planning apparaîtront ici."}</p>
      </div>
    ) : (
      <div className={cn("grid min-w-0 grid-cols-1 gap-4 transition-opacity sm:grid-cols-2 xl:grid-cols-3", loading && "opacity-60")}>
        {data.replays.map((r) => <ReplayCard key={r.id} r={r} onOpen={() => setOpenId(r.id)} onShare={() => openShare(r)} onEdit={() => setEditId(r.id)} onDelete={() => setDeleteId(r.id)} />)}
      </div>
    )}

    <Pagination page={page} pages={data.pages} total={data.total} perPage={data.perPage} onPage={goPage} />

    {/* fiche replay */}
    <Dialog open={!!openReplay} onOpenChange={(o) => !o && setOpenId(null)}>
      <DialogContent className="ms-scrollbar block max-h-[92vh] w-[calc(100vw-2rem)] max-w-[1100px] overflow-y-auto rounded-[20px] border-ms-border bg-ms-card p-0 text-ms-text sm:max-w-[1100px]">
        {openReplay && <ReplayView r={openReplay} meta={meta} onUpdated={upsert} onShareLink={(v) => openShare(openReplay, v)} onShareLive={() => setLiveShare(openReplay)} />}
      </DialogContent>
    </Dialog>

    <EditReplayDialog r={data.replays.find((r) => r.id === editId) ?? null} onClose={() => setEditId(null)} onSaved={upsert} />
    <DeleteReplayDialog r={data.replays.find((r) => r.id === deleteId) ?? null} onClose={() => setDeleteId(null)} onDeleted={removeLocal} />

    {/* partage : lien & QR code (onglet par défaut) + email */}
    <ShareVideoModal open={!!shareVideo} onOpenChange={(o) => !o && setShareVideo(null)} videoId={shareVideo?.id} videoTitle={shareVideo?.title ?? ""} />
    {/* pendant l'enregistrement : lien du live + emails qui recevront la vidéo */}
    <LiveShareDialog matchId={liveShare?.id ?? null} title={liveShare ? `${liveShare.teamA.name} vs ${liveShare.teamB.name}` : ""}
      recipients={liveShare?.extraRecipients} open={!!liveShare} onOpenChange={(o) => !o && setLiveShare(null)} />
  </div>)
}
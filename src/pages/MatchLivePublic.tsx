import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { CalendarClock, CheckCircle2, Loader2, MapPin, VideoOff } from "lucide-react"
import { organizerService, type PublicMatchLive } from "@/lib/api"
import { toast } from "sonner"

const pad = (n: number) => String(n).padStart(2, "0")
const fmtElapsed = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000)); const h = Math.floor(s / 3600)
  return h ? `${h}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}` : `${pad(Math.floor(s / 60))}:${pad(s % 60)}`
}

/** Page publique /match-live/:token : le direct du match, visible uniquement pendant l'enregistrement. */
const MatchLivePublic = () => {
  const { token } = useParams<{ token: string }>()
  const [data, setData] = useState<PublicMatchLive | null>(null)
  const [error, setError] = useState("")
  const [now, setNow] = useState(Date.now())
  const navigate = useNavigate()
  const { isAuthenticated, loading } = useAuth()

  // connexion obligatoire : on garde le lien, on se connecte (ou on crée un compte), puis on revient ici
  useEffect(() => {
    if (!token || loading) return
    if (!isAuthenticated) {
      localStorage.setItem("pending_live_token", token)
      navigate("/auth?mode=login", { replace: true })
      return
    }
    localStorage.removeItem("pending_live_token")
    organizerService.joinMatchLive(token).catch(() => { /* le live reste visible */ })
  }, [token, isAuthenticated, loading, navigate])

  useEffect(() => {
    if (!token || loading || !isAuthenticated) return
    let alive = true
    const load = () => organizerService.publicMatchLive(token)
      .then(({ data }) => {
        if (!alive) return
        if (!data.team_b) {   // live lancé par un joueur : pas de direct sur cette page, il est dans « Mes vidéos »
          alive = false
          toast.success("Le live est dans Mes vidéos")
          navigate("/dashboard", { replace: true })
          return
        }
        setData(data); setError("")
      })
      .catch((e) => { if (alive && e?.response?.status === 404) setError("Ce lien est invalide.") })
    load()
    const t = setInterval(load, 10_000)          // détecte le début et la fin du match
    return () => { alive = false; clearInterval(t) }
  }, [token, loading, isAuthenticated, navigate])

  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])

  const Message = ({ icon, title, text }: { icon: React.ReactNode; title: string; text?: string }) => (
    <div className="flex aspect-video w-full flex-col items-center justify-center gap-3 rounded-[16px] border border-ms-border bg-ms-card px-6 text-center">
      {icon}<p className="text-base font-bold text-ms-text">{title}</p>{text && <p className="text-sm text-ms-sub">{text}</p>}
    </div>)

  return (<div className="min-h-screen bg-ms-bg px-4 py-6 text-ms-text">
    <div className="mx-auto max-w-4xl space-y-4">
      <p className="text-center text-sm font-bold tracking-[0.3em] text-ms-cyan">SPOVIO</p>
      {error ? <Message icon={<VideoOff className="size-8 text-ms-muted" />} title={error} /> : !data ? (
        <div className="flex h-60 items-center justify-center"><Loader2 className="size-6 animate-spin text-ms-cyan" /></div>
      ) : (<>
        <div className="text-center">
          <h1 className="text-xl font-bold sm:text-2xl">{data.team_a}{data.team_b && <> <span className="font-normal text-ms-muted">vs</span> {data.team_b}</>}</h1>
          <p className="mt-1 flex items-center justify-center gap-1.5 text-sm text-ms-sub"><MapPin className="size-3.5" />{`${data.court} · ${data.phase}`}</p>
        </div>

        {data.state === "live" && data.live_url ? (
          <div className="relative aspect-video w-full overflow-hidden rounded-[16px] bg-black ring-1 ring-ms-red/40">
            <iframe src={data.live_url} title="Direct" allow="autoplay; fullscreen" allowFullScreen className="size-full border-none" />
            <span className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-ms-red/90 px-2.5 py-1 text-[11px] font-bold tracking-[0.14em] text-white">
              <span className="size-1.5 animate-pulse rounded-full bg-white" />EN DIRECT
            </span>
            {data.rec_started_at && <span className="pointer-events-none absolute right-3 top-3 rounded-full bg-black/65 px-2.5 py-1 font-mono text-[13px] font-bold tabular-nums text-white">{fmtElapsed(now - data.rec_started_at)}</span>}
          </div>
        ) : data.state === "live" ? (
          <Message icon={<VideoOff className="size-8 text-ms-muted" />} title="Direct indisponible" text="Le match est en cours, mais ce terrain n'a pas de flux direct." />
        ) : data.state === "starting" ? (
          <Message icon={<Loader2 className="size-8 animate-spin text-ms-cyan" />} title="Le direct démarre…" />
        ) : data.state === "upcoming" ? (
          <Message icon={<CalendarClock className="size-8 text-ms-cyan" />} title="Le match n'a pas encore commencé" text={`Prévu à ${data.start}. Le direct s'affichera ici automatiquement.`} />
        ) : (
          <Message icon={<CheckCircle2 className="size-8 text-[#22C55E]" />} title="Le match est terminé" text="Merci d'avoir suivi le direct sur Spovio." />
        )}
      </>)}
    </div>
  </div>)
}

export default MatchLivePublic
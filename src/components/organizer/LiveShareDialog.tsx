import { useEffect, useState } from "react"
import { QRCodeSVG } from "qrcode.react"
import { Check, Copy, Loader2, Mail, Plus, Radio, X } from "lucide-react"
import { toast } from "sonner"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { organizerService } from "@/lib/api"
import { GradientButton } from "./shared"
const apiError = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { error?: string } } })?.response?.data?.error || fallback
/** Partager pendant le match : lien du live (+ QR) et invitations par email.
 *  Organisateur : matchId (lien créé par l'API, liste modifiable).
 *  Joueur : liveToken (lien déjà connu, invitations envoyées par /match-live/<token>/invite). */
export function LiveShareDialog({ matchId, liveToken, title, recipients, open, onOpenChange }: {
  matchId?: string | null; liveToken?: string | null; title: string; recipients?: string[]; open: boolean; onOpenChange: (o: boolean) => void
}) {
  const asPlayer = !!liveToken
  const [url, setUrl] = useState("")
  const [hasStream, setHasStream] = useState(true)
  const [loading, setLoading] = useState(false)
  const [copied, setCopied] = useState(false)
  const [list, setList] = useState<string[]>(recipients ?? [])
  const [email, setEmail] = useState("")
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!open) return
    setList(recipients ?? []); setCopied(false); setEmail("")
    if (asPlayer) { setUrl(`${window.location.origin}/match-live/${liveToken}`); setHasStream(true); return }
    if (!matchId) return
    setUrl(""); setLoading(true)
    organizerService.liveLink(matchId)
      .then(({ data }) => { setUrl(data.url); setHasStream(data.has_stream) })
      .catch(() => toast.error("Impossible de créer le lien du live"))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, matchId, liveToken])

  const copy = async () => {
    try { await navigator.clipboard.writeText(url); setCopied(true); setTimeout(() => setCopied(false), 2000) }
    catch { toast.error("Copie impossible") }
  }
  const add = async () => {
    const e = email.trim().toLowerCase()
    if (!e || (!asPlayer && !matchId)) return
    setBusy(true)
    try {
      if (asPlayer) {
        await organizerService.inviteToLive(liveToken as string, e)
        setList((l) => [...l, e]); setEmail("")
      } else {
        const { data } = await organizerService.addRecipient(matchId as string, e)
        setList(data.match.extraRecipients ?? []); setEmail("")
      }
      toast.success("Invitation envoyée", { description: "Lien du live tout de suite, vidéo à la fin du match." })
    } catch (err) {
      toast.error(apiError(err, "Invitation impossible"))
    } finally { setBusy(false) }
  }
  const remove = async (e: string) => {
    if (asPlayer || !matchId) return
    try {
      const { data } = await organizerService.removeRecipient(matchId, e)
      setList(data.match.extraRecipients ?? [])
    } catch (err) {
      toast.error(apiError(err, "Suppression impossible"))
    }
  }

  return (<Dialog open={open} onOpenChange={onOpenChange}>
    <DialogContent className="max-w-md border-ms-border bg-ms-card text-ms-text">
      <DialogTitle className="flex items-center gap-2 text-lg font-bold"><Radio className="size-5 text-ms-red" />Partager le live</DialogTitle>
      <DialogDescription className="text-[13px] text-ms-sub">{title}</DialogDescription>

      <div className="space-y-3">
        <p className="text-sm font-semibold">Lien du direct</p>
        {loading ? <div className="flex h-24 items-center justify-center"><Loader2 className="size-5 animate-spin text-ms-cyan" /></div> : url && (<>
          <div className="flex justify-center rounded-[14px] bg-white p-3"><QRCodeSVG value={url} size={160} level="M" /></div>
          <div className="flex gap-2">
            <input readOnly value={url} onFocus={(e) => e.target.select()}
              className="h-10 min-w-0 flex-1 rounded-[10px] border border-ms-border bg-ms-bg px-3 text-[13px] text-ms-text" />
            <button type="button" onClick={copy} className="inline-flex h-10 items-center gap-1.5 rounded-[10px] border border-ms-border bg-ms-bg px-3 text-[13px] font-semibold hover:border-ms-cyan/50 hover:text-ms-cyan">
              {copied ? <Check className="size-4" /> : <Copy className="size-4" />}{copied ? "Copié" : "Copier"}
            </button>
          </div>
          <p className="text-xs text-ms-sub">
            {hasStream ? "Le direct n'est visible que pendant l'enregistrement du match. Après, la page indique que le match est terminé."
              : "Ce terrain n'a pas de flux direct configuré : la page affichera « Direct indisponible »."}
          </p>
        </>)}
      </div>

      <div className="space-y-2 border-t border-ms-border pt-4">
        <p className="flex items-center gap-2 text-sm font-semibold"><Mail className="size-4 text-ms-cyan" />Inviter au live par email</p>
        <p className="text-xs text-ms-sub">La personne reçoit tout de suite un lien pour regarder le direct (connexion ou création de compte), puis la vidéo à la fin.</p>
        <div className="flex gap-2">
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()}
            placeholder="email@exemple.com"
            className="h-10 min-w-0 flex-1 rounded-[10px] border border-ms-border bg-ms-bg px-3 text-[13px] text-ms-text placeholder:text-ms-muted" />
          <GradientButton disabled={busy || !email.trim()} onClick={add} className="h-10 px-3">
            {busy ? <Loader2 className="size-4 animate-spin" /> : <Plus className="size-4" />}{asPlayer ? "Inviter" : "Ajouter"}
          </GradientButton>
        </div>
        {list.length > 0 && (<div className="space-y-1.5 pt-1"><p className="text-xs font-semibold text-ms-sub">{`Invités (${list.length})`}</p><div className="ms-scrollbar flex max-h-28 flex-wrap gap-1.5 overflow-y-auto pr-1">
          {list.map((e) => (
            <span key={e} className="inline-flex items-center gap-1 rounded-full border border-ms-border bg-ms-bg py-1 pl-2.5 pr-1 text-xs">
              {e}
              {!asPlayer && <button type="button" aria-label={`Retirer ${e}`} onClick={() => remove(e)} className="rounded-full p-0.5 text-ms-muted hover:text-ms-red"><X className="size-3" /></button>}
            </span>))}
        </div></div>)}
      </div>
    </DialogContent>
  </Dialog>)
}
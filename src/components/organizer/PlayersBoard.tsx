import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { CalendarPlus, Camera, Loader2, Mail, Pencil, Phone, Plus, Search, Trash2, UserRound, X } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { getAssetUrl, organizerService, type OrganizerPlayer } from "@/lib/api";
import { GradientButton } from "@/components/organizer/shared";
import { cn } from "@/lib/utils";

const MIN_AGE = 15;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const apiError = (e: unknown, fallback: string) =>
  (e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? fallback;

/** Sans accents, en minuscules : pour la recherche. */
export const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const playerName = (p: { first_name?: string; last_name?: string; email: string }) =>
  `${p.first_name ?? ""} ${p.last_name ?? ""}`.trim() || p.email;

export const playerMatches = (p: OrganizerPlayer, q: string) => {
  const nq = normalize(q.trim());
  return !nq || normalize(`${p.first_name} ${p.last_name} ${p.last_name} ${p.first_name} ${p.email}`).includes(nq);
};

export function PlayerAvatar({ player, size = "size-12" }: { player: { first_name?: string; last_name?: string; email: string; photo_url?: string | null }; size?: string }) {
  const initials = (`${player.first_name?.[0] ?? ""}${player.last_name?.[0] ?? ""}` || player.email[0] || "?").toUpperCase();
  return player.photo_url ? (
    <img src={getAssetUrl(player.photo_url)} alt={playerName(player)} className={cn(size, "shrink-0 rounded-full object-cover ring-1 ring-ms-border")} />
  ) : (
    <span className={cn(size, "flex shrink-0 items-center justify-center rounded-full bg-ms-cyan/12 font-bold text-ms-cyan ring-1 ring-ms-cyan/30")}>{initials}</span>
  );
}

type FormInitial = { first_name?: string; last_name?: string; email?: string };

/** Fenêtre ajouter / modifier un joueur (réutilisée dans « Ajouter un match »). */
export function PlayerFormDialog({ open, player, initial, onClose, onSaved }: {
  open: boolean; player?: OrganizerPlayer | null; initial?: FormInitial; onClose: () => void; onSaved: (p: OrganizerPlayer) => void;
}) {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    setFirstName(player?.first_name ?? initial?.first_name ?? "");
    setLastName(player?.last_name ?? initial?.last_name ?? "");
    setEmail(player?.email ?? initial?.email ?? "");
    setPhone(player?.phone ?? "");
    setBirthDate(player?.birth_date ?? "");
    setPhoto(null); setRemovePhoto(false); setError(""); setSaving(false);
  }, [open, player, initial]);

  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);
  const shownPhoto = preview ?? (!removePhoto && player?.photo_url ? getAssetUrl(player.photo_url) : null);

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    setError("");
    const em = email.trim().toLowerCase();
    if (!EMAIL_RE.test(em)) { setError("Email invalide"); return; }
    if (!birthDate) { setError("La date de naissance est obligatoire"); return; }
    const data = { first_name: firstName.trim(), last_name: lastName.trim(), email: em, phone: phone.trim(), birth_date: birthDate };
    try {
      setSaving(true);
      let matchesUpdated = 0;
      let saved: OrganizerPlayer;
      if (player) {
        const { data: res } = await organizerService.updatePlayer(player.id, { ...data, remove_photo: removePhoto && !photo });
        saved = res.player;
        matchesUpdated = res.matches_updated ?? 0;
      } else {
        saved = (await organizerService.createPlayer(data)).data.player;
      }
      if (photo) {
        try { saved = (await organizerService.uploadPlayerPhoto(saved.id, photo)).data.player; }
        catch (e) { toast.error(apiError(e, "Joueur enregistré, mais la photo n'a pas pu être envoyée")); }
      }
      toast.success(player ? "Joueur modifié" : "Joueur ajouté", matchesUpdated
        ? { description: `${matchesUpdated} match${matchesUpdated > 1 ? "s" : ""} à venir mis à jour` }
        : undefined);
      onSaved(saved);
    } catch (e) {
      setError(apiError(e, "Enregistrement impossible"));
    } finally {
      setSaving(false);
    }
  };

  const field = "h-10 w-full rounded-[10px] border border-ms-border bg-ms-bg px-3 text-[13px] text-ms-text outline-none transition placeholder:text-ms-muted focus:border-ms-cyan focus:ring-2 focus:ring-ms-cyan/20";
  const label = "mb-1.5 block text-xs font-semibold text-ms-sub";

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !saving && onClose()}>
      <DialogContent className="w-[calc(100vw-2rem)] max-w-[520px] gap-0 rounded-[20px] border-ms-border bg-ms-card p-0 text-ms-text">
        <form onSubmit={submit} noValidate>
          <div className="border-b border-ms-border px-6 py-5">
            <DialogTitle className="text-xl font-bold">{player ? "Modifier le joueur" : "Nouveau joueur"}</DialogTitle>
            <DialogDescription className="mt-1 text-[13px] text-ms-sub">Seuls l'email et la date de naissance sont obligatoires.</DialogDescription>
          </div>
          <div className="space-y-4 px-6 py-5">
            <div className="flex items-center gap-4">
              {shownPhoto
                ? <img src={shownPhoto} alt="" className="size-16 shrink-0 rounded-full object-cover ring-1 ring-ms-border" />
                : <span className="flex size-16 shrink-0 items-center justify-center rounded-full bg-ms-bg text-ms-muted ring-1 ring-ms-border"><UserRound className="size-7" /></span>}
              <div className="flex flex-wrap gap-2">
                <button type="button" onClick={() => fileRef.current?.click()} className="inline-flex h-9 items-center gap-1.5 rounded-[10px] border border-ms-border bg-ms-bg px-3 text-xs font-semibold text-ms-text transition hover:border-ms-cyan/50">
                  <Camera className="size-3.5" />{shownPhoto ? "Changer la photo" : "Ajouter une photo"}
                </button>
                {shownPhoto && (
                  <button type="button" onClick={() => { setPhoto(null); setRemovePhoto(true); }} className="inline-flex h-9 items-center gap-1.5 rounded-[10px] px-3 text-xs font-semibold text-ms-sub transition hover:text-ms-red">
                    <X className="size-3.5" />Retirer
                  </button>
                )}
                <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) { setPhoto(f); setRemovePhoto(false); } e.target.value = ""; }} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={label} htmlFor="op-first">Prénom</label><input id="op-first" className={field} value={firstName} onChange={(e) => setFirstName(e.target.value)} maxLength={60} /></div>
              <div><label className={label} htmlFor="op-last">Nom</label><input id="op-last" className={field} value={lastName} onChange={(e) => setLastName(e.target.value)} maxLength={60} /></div>
            </div>
            <div><label className={label} htmlFor="op-email">Email <span className="text-ms-red">*</span></label><input id="op-email" type="email" inputMode="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={label} htmlFor="op-phone">Téléphone</label><input id="op-phone" type="tel" className={field} value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} /></div>
              <div>
                <label className={label} htmlFor="op-birth">Date de naissance <span className="text-ms-red">*</span></label>
                <input id="op-birth" type="date" className={field} value={birthDate} max={new Date().toISOString().slice(0, 10)} onChange={(e) => setBirthDate(e.target.value)} />
              </div>
            </div>
            <p className="text-[11px] text-ms-muted">{`${MIN_AGE} ans minimum. Prévenez le joueur que ses coordonnées sont enregistrées pour l'organisation des matchs.`}</p>
            {error && <p className="rounded-[10px] bg-ms-red/10 px-3 py-2 text-xs font-semibold text-ms-red">{error}</p>}
          </div>
          <div className="flex items-center justify-end gap-3 border-t border-ms-border px-6 py-4">
            <button type="button" onClick={onClose} disabled={saving} className="inline-flex h-11 items-center rounded-[12px] border border-ms-border bg-ms-bg px-4 text-sm font-semibold text-ms-text transition hover:bg-ms-card">Annuler</button>
            <GradientButton type="submit" disabled={saving}>{saving ? <Loader2 className="size-4 animate-spin" /> : player ? "Enregistrer" : "Ajouter le joueur"}</GradientButton>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Onglet « Joueurs » de l'organisateur : liste en cartes, recherche, ajout, modification, suppression. */
export default function PlayersBoard({ onCreateMatch }: { onCreateMatch?: (p: OrganizerPlayer) => void }) {
  const [players, setPlayers] = useState<OrganizerPlayer[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<OrganizerPlayer | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    organizerService.listPlayers()
      .then(({ data }) => setPlayers(data.players))
      .catch((e) => toast.error(apiError(e, "Impossible de charger les joueurs")))
      .finally(() => setLoading(false));
  }, []);

  const shown = useMemo(() => players.filter((p) => playerMatches(p, q)), [players, q]);

  const onSaved = (p: OrganizerPlayer) => {
    setPlayers((list) => (list.some((x) => x.id === p.id) ? list.map((x) => (x.id === p.id ? p : x)) : [...list, p]));
    setFormOpen(false);
    setEditing(null);
  };

  const remove = async (id: number) => {
    try {
      setDeleting(true);
      await organizerService.deletePlayer(id);
      setPlayers((list) => list.filter((x) => x.id !== id));
      toast.success("Joueur supprimé", { description: "Les matchs déjà créés gardent ce joueur." });
    } catch (e) {
      toast.error(apiError(e, "Suppression impossible"));
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };

  return (
    <div className="flex flex-col gap-4 rounded-[20px] border border-ms-border bg-ms-bg p-4 text-ms-text">
      <header className="flex flex-wrap items-center gap-3">
        <div className="flex h-11 min-w-[220px] flex-1 items-center gap-2 rounded-[12px] border border-ms-border bg-ms-card px-3 focus-within:border-ms-cyan focus-within:ring-2 focus-within:ring-ms-cyan/20">
          <Search className="size-4 shrink-0 text-ms-muted" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher par prénom, nom ou email" className="h-full w-full bg-transparent text-sm outline-none placeholder:text-ms-muted" />
          {q && <button type="button" onClick={() => setQ("")} className="text-ms-muted hover:text-ms-text" aria-label="Effacer"><X className="size-4" /></button>}
        </div>
        <GradientButton className="shrink-0" onClick={() => { setEditing(null); setFormOpen(true); }}><Plus className="size-4" strokeWidth={3} />Ajouter un joueur</GradientButton>
      </header>

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-[20px] border border-ms-border bg-ms-card py-16 text-sm text-ms-sub"><Loader2 className="size-4 animate-spin" />Chargement des joueurs…</div>
      ) : shown.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[20px] border border-ms-border bg-ms-card py-16 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-ms-cyan/12 text-ms-cyan ring-1 ring-ms-cyan/30"><UserRound className="size-5" /></span>
          <p className="font-semibold">{players.length === 0 ? "Aucun joueur pour le moment" : "Aucun joueur ne correspond à votre recherche"}</p>
          {players.length === 0 && <p className="text-xs text-ms-sub">Ajoutez vos joueurs ici pour les retrouver en quelques lettres lors de la création d'un match.</p>}
        </div>
      ) : (
        <>
          <p className="text-xs text-ms-sub">{`${shown.length} joueur${shown.length > 1 ? "s" : ""}`}</p>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {shown.map((p) => (
              <div key={p.id} className="flex flex-col gap-3 rounded-[16px] border border-ms-border bg-ms-card p-4">
                <div className="flex items-center gap-3">
                  <PlayerAvatar player={p} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{playerName(p)}</p>
                    {p.age !== null && <p className="text-xs text-ms-sub">{`${p.age} ans`}</p>}
                  </div>
                </div>
                <div className="space-y-1 text-xs text-ms-sub">
                  <p className="flex items-center gap-1.5 truncate"><Mail className="size-3.5 shrink-0" /><span className="truncate">{p.email}</span></p>
                  {p.phone && <p className="flex items-center gap-1.5"><Phone className="size-3.5 shrink-0" />{p.phone}</p>}
                </div>
                {confirmDelete === p.id ? (
                  <div className="flex items-center gap-2 rounded-[10px] bg-ms-red/10 p-2 text-xs">
                    <span className="flex-1 font-semibold text-ms-red">Supprimer ce joueur ?</span>
                    <button type="button" disabled={deleting} onClick={() => remove(p.id)} className="rounded-[8px] bg-ms-red px-2.5 py-1 font-semibold text-white disabled:opacity-60">{deleting ? "…" : "Oui"}</button>
                    <button type="button" disabled={deleting} onClick={() => setConfirmDelete(null)} className="rounded-[8px] px-2 py-1 font-semibold text-ms-sub hover:text-ms-text">Non</button>
                  </div>
                ) : (
                  <div className="mt-auto flex gap-2">
                    {onCreateMatch && (
                      <button type="button" onClick={() => onCreateMatch(p)} className="inline-flex h-9 items-center justify-center rounded-[10px] border border-ms-cyan/40 bg-ms-cyan/10 px-3 text-ms-cyan transition hover:bg-ms-cyan/20" title="Créer un match avec ce joueur" aria-label="Créer un match avec ce joueur"><CalendarPlus className="size-3.5" /></button>
                    )}
                    <button type="button" onClick={() => { setEditing(p); setFormOpen(true); }} className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-[10px] border border-ms-border bg-ms-bg text-xs font-semibold transition hover:border-ms-cyan/50"><Pencil className="size-3.5" />Modifier</button>
                    <button type="button" onClick={() => setConfirmDelete(p.id)} className="inline-flex h-9 items-center justify-center rounded-[10px] border border-ms-border bg-ms-bg px-3 text-ms-sub transition hover:border-ms-red/50 hover:text-ms-red" aria-label="Supprimer"><Trash2 className="size-3.5" /></button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </>
      )}

      <PlayerFormDialog open={formOpen} player={editing} onClose={() => { setFormOpen(false); setEditing(null); }} onSaved={onSaved} />
    </div>
  );
}
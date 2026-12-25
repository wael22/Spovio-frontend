import { useEffect, useState } from "react";
import { Check, Loader2, Video } from "lucide-react";
import { organizerService } from "@/lib/api";
import { GradientButton } from "@/components/organizer/shared";

/**
 * Engagement RGPD de l'organisateur (une seule fois par compte) :
 * il s'engage à prévenir les joueurs qu'ils seront filmés.
 * Tant qu'il n'a pas accepté, ses enregistrements (manuels et automatiques) sont bloqués côté serveur.
 */
export default function FilmingCommitmentBanner() {
  const [accepted, setAccepted] = useState<boolean | null>(null);
  const [checked, setChecked] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    organizerService.getFilmingCommitment()
      .then(({ data }) => setAccepted(!!data?.accepted))
      .catch(() => setAccepted(null));
  }, []);

  const accept = async () => {
    try {
      setSaving(true);
      setError("");
      await organizerService.acceptFilmingCommitment();
      setAccepted(true);
    } catch {
      setError("Impossible d'enregistrer votre engagement. Réessayez.");
    } finally {
      setSaving(false);
    }
  };

  // Rien à afficher : déjà accepté, ou statut inconnu (erreur réseau)
  if (accepted !== false) return null;

  return (
    <div className="flex items-start gap-3 rounded-[16px] border border-ms-amber/40 bg-ms-card p-4 text-ms-text">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ms-amber/15 ring-1 ring-ms-amber/40"><Video className="size-4 text-[#FBBF24]" /></span>
      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <p className="text-sm font-bold text-[#FBBF24]">Engagement requis avant d'enregistrer vos matchs</p>
          <p className="text-xs text-ms-sub">Les joueurs doivent savoir qu'ils seront filmés. Tant que cet engagement n'est pas accepté, les enregistrements (manuels et automatiques) ne démarrent pas.</p>
        </div>
        <label className="flex cursor-pointer items-start gap-2 text-sm">
          <span className="relative mt-0.5 inline-flex size-[18px] shrink-0">
            <input type="checkbox" checked={checked} onChange={(e) => setChecked(e.target.checked)}
              className="peer absolute inset-0 m-0 cursor-pointer appearance-none rounded-[5px] border-2 border-[#FBBF24]/60 bg-ms-card transition checked:border-[#FBBF24] checked:bg-[#FBBF24] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FBBF24]/40" />
            <Check strokeWidth={3} className="pointer-events-none absolute inset-0 m-auto size-3 text-[#1a1a1a] opacity-0 transition peer-checked:opacity-100" />
          </span>
          <span>Je m'engage à informer tous les joueurs des matchs que j'organise qu'ils seront filmés et que les vidéos seront diffusées sur Spovio (par exemple dans le règlement du tournoi ou par un affichage au club).</span>
        </label>
        {error && <p className="text-xs text-red-400">{error}</p>}
        <GradientButton disabled={!checked || saving} onClick={accept}>
          {saving ? <Loader2 className="size-4 animate-spin" /> : "J'accepte"}
        </GradientButton>
      </div>
    </div>
  );
}
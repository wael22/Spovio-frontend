import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Loader2, UserCheck, UserX, Users } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { matchPlayersService, MatchPlayer, MatchPlayersResponse } from "@/lib/api";
import { cn } from "@/lib/utils";

/**
 * Joueurs du match : qui est J1, J2, J3, J4 dans l'analyse IA.
 * - chacun peut se placer lui-même (« C'est moi ») sur une place libre ;
 * - le propriétaire de la vidéo nomme les joueurs sans compte et peut libérer une place.
 * Équipe A = J1 + J2, équipe B = J3 + J4 (convention de l'IA).
 * Après l'enregistrement, ouvre directement la page d'analyse du match (comme la démo).
 */
type Props = {
  open: boolean;
  onClose: () => void;
  videoId: string | number | null;
  title?: string;
  onSaved?: (data: MatchPlayersResponse) => void;
};

const TEAM_STYLE: Record<string, string> = {
  A: "border-sky-500/40 bg-sky-500/5",
  B: "border-emerald-500/40 bg-emerald-500/5",
};
const TEAM_DOT: Record<string, string> = { A: "bg-sky-500", B: "bg-emerald-500" };

/** Petit terrain vu de dessus : J1/J2 d'un côté, J3/J4 de l'autre. */
function CourtMap({ players, mySlot }: { players: MatchPlayer[]; mySlot: number | null }) {
  const pos: Record<number, [number, number]> = { 1: [30, 82], 2: [70, 82], 3: [30, 18], 4: [70, 18] };
  return (
    <svg viewBox="0 0 100 100" className="h-40 w-auto mx-auto" aria-hidden="true">
      <rect x="10" y="4" width="80" height="92" rx="3" className="fill-sky-900/30 stroke-sky-500/50" strokeWidth="1" />
      <line x1="10" y1="50" x2="90" y2="50" className="stroke-foreground/60" strokeWidth="1.2" />
      <line x1="10" y1="28" x2="90" y2="28" className="stroke-sky-500/40" strokeWidth=".6" />
      <line x1="10" y1="72" x2="90" y2="72" className="stroke-sky-500/40" strokeWidth=".6" />
      <line x1="50" y1="28" x2="50" y2="72" className="stroke-sky-500/40" strokeWidth=".6" />
      {players.map((p) => {
        const [x, y] = pos[p.slot];
        const me = p.slot === mySlot;
        return (
          <g key={p.slot}>
            <circle cx={x} cy={y} r={me ? 8 : 7} className={p.team === "A" ? "fill-sky-500" : "fill-emerald-500"} opacity={me ? 1 : 0.85} />
            {me && <circle cx={x} cy={y} r={10.5} fill="none" className="stroke-foreground" strokeWidth="1" />}
            <text x={x} y={y + 2.6} textAnchor="middle" fontSize="7" fontWeight="700" fill="#fff">{p.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

export function MatchPlayersModal({ open, onClose, videoId, title, onSaved }: Props) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [data, setData] = useState<MatchPlayersResponse | null>(null);
  const [names, setNames] = useState<Record<number, string>>({});
  const [mySlot, setMySlot] = useState<number | null>(null);
  const [release, setRelease] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open || videoId == null) return;
    setLoading(true);
    setRelease([]);
    matchPlayersService
      .get(videoId)
      .then((res) => {
        setData(res.data);
        setMySlot(res.data.my_slot);
        setNames(Object.fromEntries(res.data.players.map((p) => [p.slot, p.has_account || p.is_default_name ? "" : p.name])));
      })
      .catch(() => {
        toast.error(t("components.matchPlayers.loadError", "Impossible de charger les joueurs de ce match."));
        onClose();
      })
      .finally(() => setLoading(false));
  }, [open, videoId]); // eslint-disable-line react-hooks/exhaustive-deps

  const takenByOther = (p: MatchPlayer) => p.has_account && !p.is_me && !release.includes(p.slot);

  const save = async () => {
    if (!data || videoId == null) return;
    setSaving(true);
    try {
      const body: Record<string, unknown> = {};
      if (mySlot !== data.my_slot) body.my_slot = mySlot;
      if (data.can_edit_names) {
        body.players = data.players.map((p) => ({
          slot: p.slot,
          name: names[p.slot] ?? "",
          ...(release.includes(p.slot) ? { release: true } : {}),
        }));
      }
      const res = await matchPlayersService.save(videoId, body);
      toast.success(t("components.matchPlayers.savedOpening", "Joueurs du match enregistrés. Ouverture de l'analyse…"));
      onSaved?.(res.data);
      onClose();
      // comme la démo : on enchaîne directement sur l'analyse du match
      navigate(`/analytics/${videoId}`);
    } catch (err: any) {
      const code = err?.response?.data?.error;
      toast.error(
        code === "slot_taken"
          ? t("components.matchPlayers.slotTaken", "Cette place vient d'être prise par un autre joueur.")
          : t("components.matchPlayers.saveError", "L'enregistrement a échoué. Réessayez.")
      );
    } finally {
      setSaving(false);
    }
  };

  const players = data?.players ?? [];

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="w-[95vw] sm:max-w-lg max-h-[92vh] overflow-y-auto rounded-2xl">
        <DialogTitle className="flex items-center gap-2 text-lg">
          <Users className="h-5 w-5 text-primary" />
          {t("components.matchPlayers.title", "Joueurs du match")}
        </DialogTitle>
        <DialogDescription>
          {title ? <span className="font-medium text-foreground">{title} · </span> : null}
          {t(
            "components.matchPlayers.intro",
            "Indiquez qui est qui : l'analyse IA attribue ses statistiques à J1, J2 (équipe A) et J3, J4 (équipe B), selon leur position au début de la vidéo."
          )}
        </DialogDescription>

        {loading || !data ? (
          <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : (
          <>
            <CourtMap players={players} mySlot={mySlot} />

            <div className="space-y-2.5">
              {players.map((p) => {
                const mine = mySlot === p.slot;
                const other = takenByOther(p);
                return (
                  <div key={p.slot} className={cn("rounded-xl border p-3", TEAM_STYLE[p.team], mine && "ring-2 ring-primary")}>
                    <div className="flex items-center gap-3">
                      <span className={cn("grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-bold text-white", TEAM_DOT[p.team])}>
                        {p.label}
                      </span>
                      <div className="min-w-0 flex-1">
                        {mine ? (
                          <div className="font-semibold">{t("components.matchPlayers.you", "Vous")}</div>
                        ) : other ? (
                          <div className="font-semibold truncate">{p.name}</div>
                        ) : data.can_edit_names ? (
                          <Input
                            value={names[p.slot] ?? ""}
                            maxLength={60}
                            placeholder={t("components.matchPlayers.namePlaceholder", "Nom", {})}
                            onChange={(e) => setNames((s) => ({ ...s, [p.slot]: e.target.value }))}
                            className="h-9"
                          />
                        ) : (
                          <div className="font-semibold truncate">{p.name}</div>
                        )}
                        <div className="text-xs text-muted-foreground">
                          {t("components.matchPlayers.team", "Équipe {{team}}", { team: p.team })}
                          {other && ` · ${t("components.matchPlayers.hasAccount", "compte Spovio")}`}
                        </div>
                      </div>

                      {mine ? (
                        <Button variant="ghost" size="sm" onClick={() => setMySlot(null)}>
                          {t("components.matchPlayers.notMe", "Ce n'est pas moi")}
                        </Button>
                      ) : other ? (
                        data.can_edit_names && (
                          <Button variant="ghost" size="sm" onClick={() => setRelease((r) => [...r, p.slot])} title={t("components.matchPlayers.releaseHint", "Retirer ce compte de la place")}>
                            <UserX className="h-4 w-4" />
                          </Button>
                        )
                      ) : (
                        <Button variant="outline" size="sm" onClick={() => setMySlot(p.slot)}>
                          <UserCheck className="h-4 w-4 mr-1" />
                          {t("components.matchPlayers.thatsMe", "C'est moi")}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button variant="ghost" onClick={onClose} disabled={saving}>
                {t("common.cancel", "Annuler")}
              </Button>
              <Button onClick={save} disabled={saving}>
                {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                {t("components.matchPlayers.saveAndOpen", "Enregistrer et voir l'analyse")}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default MatchPlayersModal;

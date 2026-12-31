import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Bot, Check, Loader2, Lock, Pencil, PlusCircle, Shield, Sparkles, UserCheck, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { aiMatchAnalyticsService, matchPlayersService, MatchPlayer, MatchPlayersResponse } from "@/lib/api";
import { cn } from "@/lib/utils";

/**
 * Configuration du Match (présentation de la démo, données réelles).
 * Le joueur choisit sa place J1 à J4 de l'analyse IA, puis on ouvre directement l'analyse du match.
 * Équipe A = J1 + J2, équipe B = J3 + J4 (convention de l'IA).
 * Le propriétaire de la vidéo peut aussi nommer les joueurs sans compte (crayon).
 * Pas encore de photos des joueurs : l'IA ne fournit pas de vignettes, on affiche J1 à J4 aux couleurs des équipes.
 */
type Props = {
  open: boolean;
  onClose: () => void;
  videoId: string | number | null;
  title?: string;
  onSaved?: (data: MatchPlayersResponse) => void;
};

const TEAM_AVATAR: Record<string, string> = {
  A: "from-sky-400 to-sky-600",
  B: "from-emerald-400 to-emerald-600",
};

// photos-joueurs-31-12 : photo du joueur (IA) à la place du rond, badge J1..J4 en bas à droite
function PlayerAvatar({ player, state, photo }: { player: MatchPlayer; state: "self" | "locked" | "free"; photo?: string }) {
  if (photo) {
    return (
      <div className="relative shrink-0">
        <img
          src={photo}
          alt={player.label}
          loading="lazy"
          className={cn(
            // photos-joueurs-rond : photo ronde centrée sur le joueur, agrandie au survol
            "relative w-14 h-14 rounded-full object-cover object-center border-2 shadow-sm transition-transform duration-200 bg-muted origin-left hover:scale-[2.4] hover:z-30 hover:shadow-xl",
            state === "self" && "border-[#0EA5E9] ring-2 ring-[#0EA5E9]/40 scale-105",
            state === "locked" && "border-amber-500/40 grayscale-[40%] opacity-80",
            state === "free" && "border-background group-hover:border-[#0EA5E9]/50"
          )}
        />
        <span
          className={cn(
            "absolute -bottom-1 -right-1 min-w-[22px] h-[18px] px-1 rounded-full flex items-center justify-center text-[9px] font-black text-white border-2 border-background bg-gradient-to-br shadow",
            TEAM_AVATAR[player.team]
          )}
        >
          {player.label}
        </span>
      </div>
    );
  }
  return (
    <div
      className={cn(
        "relative w-11 h-11 rounded-full flex items-center justify-center border-2 shrink-0 bg-gradient-to-br text-white font-black text-sm shadow-sm transition-all",
        TEAM_AVATAR[player.team],
        state === "self" && "border-[#0EA5E9] ring-2 ring-[#0EA5E9]/40 scale-105",
        state === "locked" && "border-amber-500/40 grayscale-[40%] opacity-80",
        state === "free" && "border-background group-hover:border-[#0EA5E9]/50"
      )}
    >
      {player.label}
    </div>
  );
}

export function MatchPlayersModal({ open, onClose, videoId, title, onSaved }: Props) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState<MatchPlayersResponse | null>(null);
  const [names, setNames] = useState<Record<number, string>>({});
  const [editing, setEditing] = useState<number | null>(null);
  const [mySlot, setMySlot] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [photos, setPhotos] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open || videoId == null) return;
    let alive = true;
    setPhotos({});
    aiMatchAnalyticsService
      .playerPhotos(videoId)
      .then((res) => alive && setPhotos(res.data?.photos || {}))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [open, videoId]);

  useEffect(() => {
    if (!open || videoId == null) return;
    setLoading(true);
    setEditing(null);
    matchPlayersService
      .get(videoId)
      .then((res) => {
        setData(res.data);
        const free = res.data.players.find((p) => !p.has_account || p.is_me);
        setMySlot(res.data.my_slot ?? free?.slot ?? null);
        setNames(Object.fromEntries(res.data.players.map((p) => [p.slot, p.has_account || p.is_default_name ? "" : p.name])));
      })
      .catch(() => {
        toast.error(t("components.matchPlayers.loadError", "Impossible de charger les joueurs de ce match."));
        onClose();
      })
      .finally(() => setLoading(false));
  }, [open, videoId]); // eslint-disable-line react-hooks/exhaustive-deps

  const players = data?.players ?? [];
  const lockedBy = (p: MatchPlayer) => p.has_account && !p.is_me;
  const userName = user?.name || t("components.matchPlayers.you", "vous");

  const choose = (p: MatchPlayer) => {
    if (lockedBy(p)) {
      toast.warning(t("components.matchPlayers.alreadyTaken", "Cette place est déjà prise par {{name}}.", { name: p.name }));
      return;
    }
    setMySlot(p.slot);
  };

  const save = async () => {
    if (!data || videoId == null) return;
    if (mySlot == null) {
      toast.warning(t("components.matchPlayers.pickOne", "Choisissez votre place sur le terrain."));
      return;
    }
    setSaving(true);
    try {
      const body: Record<string, unknown> = {};
      if (mySlot !== data.my_slot) body.my_slot = mySlot;
      if (data.can_edit_names) {
        body.players = data.players
          .filter((p) => !p.has_account && p.slot !== mySlot)
          .map((p) => ({ slot: p.slot, name: names[p.slot] ?? "" }));
      }
      const res = await matchPlayersService.save(videoId, body);
      toast.success(t("components.matchPlayers.savedOpening", "Joueurs du match enregistrés. Ouverture de l'analyse…"));
      onSaved?.(res.data);
      onClose();
      // joueur-choisi : l'analyse s'ouvre sur ma place
      const slot = res.data?.my_slot ?? mySlot;
      navigate(slot ? `/analytics/${videoId}?player=${slot}` : `/analytics/${videoId}`);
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

  return (
    <Dialog open={open} onOpenChange={(o) => !o && !saving && onClose()}>
      <DialogContent className="w-[95vw] sm:max-w-xl max-h-[92vh] sm:max-h-[85vh] flex flex-col p-0 gap-0 overflow-hidden bg-card border-border text-foreground rounded-2xl sm:rounded-3xl shadow-2xl">
        <DialogTitle className="sr-only">{t("components.matchPlayers.setupTitle", "Configuration du Match")}</DialogTitle>
        <DialogDescription className="sr-only">
          {t("components.matchPlayers.identify", "Identifiez-vous sur le terrain")}
        </DialogDescription>

        {/* En-tête */}
        <div className="flex-none px-4 py-3 sm:px-5 sm:py-3.5 border-b border-border bg-gradient-to-r from-sky-100 via-sky-50 to-cyan-100 dark:from-sky-950/70 dark:via-neutral-950 dark:to-cyan-950/60 pr-12">
          <div className="flex items-center gap-2 mb-0.5">
            <h2 className="text-base sm:text-lg font-black tracking-tight text-foreground">
              {t("components.matchPlayers.setupTitle", "Configuration du Match")}
            </h2>
            <span className="text-[10px] sm:text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-sky-200/70 dark:bg-sky-900/60 text-sky-700 dark:text-sky-300 border border-sky-300 dark:border-sky-700">
              {t("components.matchPlayers.padel", "Padel")}
            </span>
          </div>
          <p className="text-xs text-muted-foreground font-medium truncate">
            {title ? `${title} · ` : ""}
            {t("components.matchPlayers.identify", "Identifiez-vous sur le terrain")}
          </p>
        </div>

        {/* Corps */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-3 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 min-w-0">
              <Bot className="h-3.5 w-3.5 text-cyan-500 shrink-0" />
              <span className="truncate">{t("components.matchPlayers.whoAreYou", "Qui êtes-vous sur le terrain ?")}</span>
            </span>
            <Badge variant="outline" className="border-blue-500/40 text-blue-600 dark:text-blue-400 text-[10px] font-mono font-bold px-2 py-0.5 shrink-0 whitespace-nowrap flex items-center gap-1">
              {loading ? (
                <>
                  <Loader2 className="h-3 w-3 animate-spin" />
                  <span>{t("components.matchPlayers.loading", "Chargement…")}</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-3 w-3 animate-pulse text-cyan-400" />
                  <span>{t("components.matchPlayers.detected", "{{count}} détectés", { count: players.length || 4 })}</span>
                </>
              )}
            </Badge>
          </div>

          {loading || !data ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              {players.map((p) => {
                const locked = lockedBy(p);
                const isSelf = mySlot === p.slot && !locked;
                const shownName =
                  names[p.slot]?.trim() ||
                  (p.is_default_name || p.is_me ? `${t("components.matchPlayers.player", "Joueur")} ${p.slot}` : p.name);
                const canRename = data.can_edit_names && !p.has_account && !isSelf;
                return (
                  <motion.div
                    key={p.slot}
                    whileHover={{ scale: locked ? 1 : 1.005 }}
                    whileTap={{ scale: locked ? 1 : 0.995 }}
                    onClick={() => editing !== p.slot && choose(p)}
                    className={cn(
                      "flex items-center justify-between gap-2 transition-all duration-200 group py-2 px-2.5 sm:px-3 rounded-xl border",
                      locked
                        ? "opacity-60 cursor-not-allowed select-none border-border/40 bg-muted/20"
                        : isSelf
                        ? "cursor-pointer bg-[#0EA5E9]/10 border-[#0EA5E9] ring-2 ring-[#0EA5E9]/30"
                        : "cursor-pointer bg-card hover:bg-muted/40 border-border hover:border-[#0EA5E9]/40"
                    )}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="shrink-0">
                        {isSelf ? (
                          <div className="w-7 h-7 rounded-full bg-[#0EA5E9] text-white flex items-center justify-center">
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </div>
                        ) : locked ? (
                          <div className="w-7 h-7 rounded-full bg-amber-500/20 text-amber-500 flex items-center justify-center border border-amber-500/40">
                            <Lock className="h-3 w-3" />
                          </div>
                        ) : (
                          <div className="w-7 h-7 rounded-full border border-muted-foreground/40 text-muted-foreground group-hover:border-[#0EA5E9] flex items-center justify-center transition-colors">
                            <PlusCircle className="h-3.5 w-3.5" />
                          </div>
                        )}
                      </div>
                      <PlayerAvatar player={p} state={isSelf ? "self" : locked ? "locked" : "free"} photo={photos[String(p.slot)]} />
                      <span
                        className={cn(
                          "text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-md border shrink-0",
                          p.team === "A"
                            ? "text-sky-600 dark:text-sky-300 border-sky-500/30 bg-sky-500/10"
                            : "text-emerald-600 dark:text-emerald-300 border-emerald-500/30 bg-emerald-500/10"
                        )}
                      >
                        {t("components.matchPlayers.team", "Équipe")} {p.team}
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-1.5 min-w-0 ml-1">
                      {isSelf ? (
                        <span className="text-xs sm:text-sm font-extrabold text-[#0EA5E9] flex items-center gap-1 min-w-0">
                          <UserCheck className="h-3.5 w-3.5 shrink-0" />
                          <span className="truncate max-w-[130px] sm:max-w-[220px] uppercase">
                            {t("components.matchPlayers.itsMe", "C'est moi")} ({userName})
                          </span>
                        </span>
                      ) : locked ? (
                        <span className="text-xs font-bold text-amber-500 truncate max-w-[150px] sm:max-w-[220px]">
                          {t("components.matchPlayers.takenBy", "Pris par {{name}}", { name: p.name })}
                        </span>
                      ) : editing === p.slot ? (
                        <span className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <input
                            autoFocus
                            maxLength={60}
                            value={names[p.slot] ?? ""}
                            placeholder={`${t("components.matchPlayers.player", "Joueur")} ${p.slot}`}
                            onChange={(e) => setNames((n) => ({ ...n, [p.slot]: e.target.value }))}
                            onKeyDown={(e) => e.key === "Enter" && setEditing(null)}
                            className="h-8 w-36 sm:w-44 rounded-lg border border-border bg-background px-2 text-xs"
                          />
                          <button type="button" onClick={() => setEditing(null)} className="p-1 rounded-md hover:bg-muted" aria-label="OK">
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </span>
                      ) : (
                        <>
                          <span className="text-xs font-bold text-foreground group-hover:text-[#0EA5E9] transition-colors truncate max-w-[130px] sm:max-w-[220px]">
                            {shownName}
                          </span>
                          {canRename && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditing(p.slot);
                              }}
                              className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
                              aria-label={t("components.matchPlayers.rename", "Nommer ce joueur")}
                              title={t("components.matchPlayers.rename", "Nommer ce joueur")}
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                          )}
                          {canRename && names[p.slot] && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setNames((n) => ({ ...n, [p.slot]: "" }));
                              }}
                              className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
                              aria-label={t("components.matchPlayers.clearName", "Effacer le nom")}
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </motion.div>
                );
              })}
              <p className="text-[11px] text-muted-foreground px-1 pt-1">
                {t(
                  "components.matchPlayers.teamsHint",
                  "J1 et J2 forment l'équipe A, J3 et J4 l'équipe B, d'après leur position au début de la vidéo."
                )}
              </p>
            </div>
          )}
        </div>

        {/* Pied */}
        <div className="flex-none p-3 sm:p-4 px-4 sm:px-6 border-t border-border bg-muted/40 dark:bg-neutral-950 flex items-center justify-between gap-2">
          <div className="hidden sm:flex items-center gap-2 text-xs text-muted-foreground">
            <Shield className="h-3.5 w-3.5 text-[#0EA5E9] shrink-0" />
            <span>{t("components.matchPlayers.footer", "Vos statistiques IA s'affichent après l'enregistrement")}</span>
          </div>
          <div className="flex items-center justify-end gap-2 sm:gap-3 w-full sm:w-auto">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              disabled={saving}
              className="text-xs text-muted-foreground hover:text-foreground rounded-full px-4"
            >
              {t("components.matchPlayers.cancel", "Annuler")}
            </Button>
            <Button
              size="sm"
              onClick={save}
              disabled={saving || loading || !data}
              className="bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-bold gap-1.5 shadow-md shadow-sky-500/25 text-xs px-5 rounded-full"
            >
              {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
              {t("components.matchPlayers.confirm", "Confirmer")}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

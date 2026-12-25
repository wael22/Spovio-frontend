import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Clock, Hand, Loader2, MapPin, Plus, Timer, Zap } from "lucide-react";
import { toast } from "sonner";
import type { Match } from "@/lib/tournament/types";
import { fmtDayShort, fmtTime, fullName } from "@/lib/tournament/utils";
import { DayTimeline } from "@/components/organizer/DayTimeline";
import { DayStrip, toISODate } from "@/components/organizer/DayStrip";
import { GradientButton } from "@/components/organizer/shared";
import { AddMatchDialog } from "@/components/organizer/AddMatchDialog";
import { MatchDetailsSheet, type RecordingActions, type RecordingConfig } from "@/components/organizer/MatchDetailsSheet";
import { LiveMatchesBar } from "@/components/organizer/LiveMatchesBar";
import FilmingCommitmentBanner from "@/components/organizer/FilmingCommitmentBanner";
import { organizerService, type OrganizerMatchPatch } from "@/lib/api";

type PrefillPlayer = { firstName: string; lastName: string; email: string };
type DialogState = { open: boolean; prefill?: { date?: string; court?: string; start?: number; player?: PrefillPlayer } };
type CourtOption = { id: number; label: string; hasAi: boolean };

/* ---------- notification « fin d'enregistrement proche » : indique QUEL match (plusieurs matchs en même temps) ---------- */
function RecordingEndToast({ match, remaining, manual, maxMinutes }: { match: Match; remaining: number; manual: boolean; maxMinutes: number }) {
  const team = (t: Match["teamA"]) => t.name?.trim() && t.name.trim() !== "/" ? t.name : t.players.map(fullName).filter((n) => n.trim()).join(" / ") || "Équipe";
  return (<div className="flex w-[min(92vw,380px)] items-stretch overflow-hidden rounded-[16px] border border-ms-amber/40 bg-ms-card text-ms-text shadow-[0_18px_40px_-12px_rgba(245,158,11,.45)]">
    <div className="w-1.5 shrink-0 bg-gradient-to-b from-[#FBBF24] to-ms-amber" />
    <div className="min-w-0 flex-1 space-y-2 p-3.5">
      <div className="flex items-center gap-2">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-ms-amber/15 ring-1 ring-ms-amber/40"><Timer className="size-4 animate-pulse text-[#FBBF24]" /></span>
        <div className="min-w-0">
          <p className="text-[13px] font-bold text-[#FBBF24]">{manual ? `Arrêt automatique dans ${remaining} min` : `Fin d'enregistrement dans ${remaining} min`}</p>
          <p className="truncate text-sm font-semibold">{`${team(match.teamA)} vs ${team(match.teamB)}`}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-ms-sub">
        <span className="inline-flex items-center gap-1 rounded-full bg-ms-bg px-2 py-0.5 ring-1 ring-ms-border"><MapPin className="size-3" />{match.court}</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-ms-bg px-2 py-0.5 ring-1 ring-ms-border"><Clock className="size-3" />{fmtTime(match.start)}</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-ms-bg px-2 py-0.5 ring-1 ring-ms-border">{manual ? <Hand className="size-3" /> : <Zap className="size-3" />}{manual ? "Manuel" : "Auto"}</span>
      </div>
      <p className="text-[11px] leading-4 text-ms-muted">{manual ? `Durée maximale ${maxMinutes} min. Arrêtez l'enregistrement à la fin du match.` : "Ouvrez la fiche du match pour prolonger sans couper la vidéo."}</p>
    </div>
  </div>);
}

const apiError = (e: unknown, fallback: string) =>
  (e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? fallback;

/** Convertit un patch du frontend (camelCase) vers le format de l'API. */
function toApiPatch(patch: Partial<Match>): OrganizerMatchPatch {
  const out: OrganizerMatchPatch = {};
  if ("sets" in patch && patch.sets) out.sets = patch.sets;
  if ("status" in patch && patch.status) out.status = patch.status;
  if ("phase" in patch && patch.phase) out.phase = patch.phase;
  if ("launchMode" in patch && patch.launchMode) out.launch_mode = patch.launchMode;
  if ("history" in patch && patch.history) out.history = patch.history;
  if ("aiRequested" in patch && patch.aiRequested !== undefined) out.ai_requested = patch.aiRequested;
  if ("recordingStart" in patch && patch.recordingStart !== undefined) out.recording_start = patch.recordingStart;
  // recording / recStartedAt / recElapsedMs sont pilotés par le serveur (routes /recording/*)
  return out;
}

export default function PlanningBoard({ initialPlayer, onInitialPlayerUsed }: { initialPlayer?: PrefillPlayer | null; onInitialPlayerUsed?: () => void } = {}) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [courtOptions, setCourtOptions] = useState<CourtOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(() => toISODate(new Date()));
  const [zoom, setZoom] = useState(1);
  const [dialog, setDialog] = useState<DialogState>({ open: false });
  const [detailsId, setDetailsId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [recConfig, setRecConfig] = useState<RecordingConfig>({ enabled: false, auto: false, maxMinutes: 160, extendStep: 30 });

  const courts = useMemo(() => courtOptions.map((c) => c.label), [courtOptions]);
  // terrains où l'admin a autorisé l'IA : la case « Analyse IA » n'apparaît que pour eux
  const aiCourts = useMemo(() => courtOptions.filter((c) => c.hasAi).map((c) => c.label), [courtOptions]);
  const labelById = useMemo(() => new Map(courtOptions.map((c) => [c.id, c.label])), [courtOptions]);
  const idByLabel = useMemo(() => new Map(courtOptions.map((c) => [c.label, c.id])), [courtOptions]);

  // Le libellé affiché du terrain vient de la liste des terrains (gère "Club · Terrain" si plusieurs clubs)
  const withLabel = useCallback((m: Match): Match => ({ ...m, court: (m.courtId && labelById.get(m.courtId)) || m.court }), [labelById]);

  /* ---------- chargement : terrains attribués + matchs ---------- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [{ data: c }, { data: m }] = await Promise.all([organizerService.getMyCourts(), organizerService.listMatches()]);
        if (cancelled) return;
        const multiClub = new Set(c.courts.map((x) => x.club_id)).size > 1;
        const options = c.courts.map((x) => ({ id: x.id, label: multiClub && x.club_name ? `${x.club_name} · ${x.name}` : x.name, hasAi: !!x.has_ai }));
        const labels = new Map(options.map((o) => [o.id, o.label]));
        setCourtOptions(options);
        if (m.recording) setRecConfig({ enabled: m.recording.enabled, auto: m.recording.auto, maxMinutes: m.recording.max_minutes, extendStep: m.recording.extend_max_step });
        setMatches(m.matches.map((x) => ({ ...x, court: (x.courtId && labels.get(x.courtId)) || x.court })));
      } catch (e) {
        if (!cancelled) toast.error(apiError(e, "Impossible de charger le planning"));
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  /* ---------- « Créer un match avec ce joueur » (depuis l'onglet Joueurs) ---------- */
  useEffect(() => {
    if (!initialPlayer || loading) return;
    if (courts.length > 0) setDialog({ open: true, prefill: { date: selectedDate, player: initialPlayer } });
    else toast.error("Aucun terrain ne vous a été attribué");
    onInitialPlayerUsed?.();
  }, [initialPlayer, loading, courts.length, selectedDate, onInitialPlayerUsed]);

  /* ---------- création ---------- */
  const addMatch = async (m: Match) => {
    const courtId = idByLabel.get(m.court);
    if (!courtId) { toast.error("Terrain inconnu"); return; }
    try {
      const { data } = await organizerService.createMatch({
        court_id: courtId, date: m.date, start: m.start, duration: m.duration, phase: m.phase, launch_mode: m.launchMode, ai_requested: !!m.aiRequested,
        team_a: { name: m.teamA.name, players: m.teamA.players.map((p) => ({ first_name: p.firstName, last_name: p.lastName, email: p.email })) },
        team_b: { name: m.teamB.name, players: m.teamB.players.map((p) => ({ first_name: p.firstName, last_name: p.lastName, email: p.email })) },
      });
      setMatches((p) => [...p, withLabel(data.match)]);
      setSelectedDate(data.match.date);
      setDialog({ open: false });
      toast.success("Match ajouté", { description: `${m.court} · ${fmtDayShort(m.date)}` });
    } catch (e) {
      toast.error(apiError(e, "Erreur lors de la création du match"));
    }
  };

  /* ---------- modification (créneau, terrain, mode, joueurs) ---------- */
  const saveEdit = async (m: Match) => {
    const courtId = idByLabel.get(m.court);
    if (!courtId) { toast.error("Terrain inconnu"); return; }
    try {
      const { data } = await organizerService.updateMatch(m.id, {
        court_id: courtId, date: m.date, start: m.start, launch_mode: m.launchMode,
        ai_requested: !!m.aiRequested,
        team_a: { name: m.teamA.name, players: m.teamA.players.map((p) => ({ first_name: p.firstName, last_name: p.lastName, email: p.email })) },
        team_b: { name: m.teamB.name, players: m.teamB.players.map((p) => ({ first_name: p.firstName, last_name: p.lastName, email: p.email })) },
      });
      setMatches((p) => p.map((x) => (x.id === m.id ? withLabel(data.match) : x)));
      setSelectedDate(data.match.date);
      setEditingId(null);
      toast.success("Match modifié");
    } catch (e) {
      toast.error(apiError(e, "Modification impossible"));
    }
  };

  /* ---------- mise à jour : locale immédiate + envoi groupé à l'API ---------- */
  const pending = useRef(new Map<string, { patch: Partial<Match>; timer: ReturnType<typeof setTimeout> }>());
  const flush = useCallback(async (id: string) => {
    const entry = pending.current.get(id);
    if (!entry) return;
    pending.current.delete(id);
    const body = toApiPatch(entry.patch);
    if (Object.keys(body).length === 0) return;
    try {
      const { data } = await organizerService.updateMatch(id, body);
      // on ne remplace que si aucune autre modification n'attend pour ce match
      if (!pending.current.has(id)) setMatches((p) => p.map((x) => (x.id === id ? withLabel(data.match) : x)));
    } catch (e) {
      toast.error(apiError(e, "Modification non enregistrée"));
      try {
        const { data } = await organizerService.listMatches();
        setMatches(data.matches.map(withLabel));
      } catch { /* on garde l'état local */ }
    }
  }, [withLabel]);

  const updateMatch = useCallback((id: string, patch: Partial<Match>) => {
    setMatches((p) => p.map((m) => (m.id === id ? { ...m, ...patch } : m)));
    const prev = pending.current.get(id);
    if (prev) clearTimeout(prev.timer);
    const merged = { ...(prev?.patch ?? {}), ...patch };
    // le score part après 600 ms sans frappe ; le reste presque tout de suite
    const delay = "sets" in patch ? 600 : 50;
    pending.current.set(id, { patch: merged, timer: setTimeout(() => flush(id), delay) });
  }, [flush]);

  /* ---------- enregistrement réel : lancer / arrêter / prolonger / supprimer ---------- */
  const replace = useCallback((m: Match) => setMatches((p) => p.map((x) => (x.id === m.id ? withLabel(m) : x))), [withLabel]);
  const actions: RecordingActions = useMemo(() => ({
    start: async (id) => {
      await flush(id);
      try {
        const { data } = await organizerService.startRecording(id);
        replace(data.match);
        toast.success("Enregistrement lancé", { description: `${data.match.court} · solde : ${data.credits_balance} crédit(s)` });
      } catch (e) { toast.error(apiError(e, "Impossible de lancer l'enregistrement")); }
    },
    stop: async (id) => {
      try {
        const { data } = await organizerService.stopRecording(id);
        replace(data.match);
        toast.info("Enregistrement arrêté", { description: "La vidéo est en cours de traitement" });
      } catch (e) { toast.error(apiError(e, "Impossible d'arrêter l'enregistrement")); }
    },
    extend: async (id, minutes) => {
      try {
        const { data } = await organizerService.extendRecording(id, minutes);
        replace(data.match);
        toast.success(`Enregistrement prolongé de ${minutes} min`);
      } catch (e) { toast.error(apiError(e, "Prolongation impossible")); }
    },
    switchCourt: async (id, courtId) => {
      try {
        const { data } = await organizerService.switchCourt(id, courtId);
        replace(data.match);
        toast.success(`Match déplacé sur ${withLabel(data.match).court}`, { description: "La partie précédente est conservée, l'enregistrement continue." });
      } catch (e) {
        toast.error(apiError(e, "Changement de terrain impossible"));
        try { const { data } = await organizerService.listMatches(); setMatches(data.matches.map(withLabel)); } catch { /* prochain tour */ }
      }
    },
    remove: async (id) => {
      try {
        await organizerService.deleteMatch(id);
        setMatches((p) => p.filter((x) => x.id !== id));
        setDetailsId(null);
        toast.success("Match supprimé");
      } catch (e) { toast.error(apiError(e, "Suppression impossible")); }
    },
  }), [flush, replace, withLabel]);

  // resynchronisation toutes les 15 s pendant un enregistrement (fin auto, arrêt…) ET tant qu'un match auto
  // du jour attend son lancement (sinon le lancement automatique n'apparaît qu'au rechargement de la page)
  const todayIso = toISODate(new Date());
  const hasLive = matches.some((m) => m.recording === "on" || m.recording === "starting")
    || matches.some((m) => m.launchMode === "auto" && m.recording === "off" && m.date === todayIso && !["done", "cancelled"].includes(m.status));
  useEffect(() => {
    if (!hasLive) return;
    const t = setInterval(async () => {
      if (pending.current.size) return;
      try { const { data } = await organizerService.listMatches(); setMatches(data.matches.map(withLabel)); } catch { /* réessai au prochain tour */ }
    }, 15_000);
    return () => clearInterval(t);
  }, [hasLive, withLabel]);

  // notification par match quand la fin approche (auto : 20 min avant la fin ; manuel : 10 min avant le plafond).
  // Re-notifie après une prolongation. Sans bouton : elle reste lisible même si une fiche est ouverte.
  const notified = useRef<Set<string>>(new Set());
  useEffect(() => {
    const check = () => {
      const now = Date.now();
      for (const m of matches) {
        if (m.recording !== "on" || !m.recStartedAt) { notified.current.delete(m.id); continue; }
        const manual = m.launchMode === "manual";
        const remaining = Math.ceil(((m.recPlannedMinutes ?? m.duration) * 60_000 - (now - m.recStartedAt)) / 60_000);
        if (remaining > 20) { notified.current.delete(m.id); continue; }
        if (remaining <= 0 || notified.current.has(m.id)) continue;
        notified.current.add(m.id);
        toast.custom(() => <RecordingEndToast match={m} remaining={remaining} manual={manual} maxMinutes={recConfig.maxMinutes} />,
          { id: `rec-end-${m.id}`, duration: 3_000, position: "top-right" });
      }
    };
    check();
    const t = setInterval(check, 15_000);
    return () => clearInterval(t);
  }, [matches, recConfig.maxMinutes]);

  // envoie ce qui reste en attente si on quitte la page
  useEffect(() => () => { for (const id of [...pending.current.keys()]) flush(id); }, [flush]);

  const today = toISODate(new Date());
  const nowMin = selectedDate === today ? new Date().getHours() * 60 + new Date().getMinutes() : null;
  const matchDates = useMemo(() => [...new Set(matches.map((m) => m.date))], [matches]);
  const detailsMatch = matches.find((m) => m.id === detailsId) ?? null;
  const editingMatch = matches.find((m) => m.id === editingId) ?? null;

  return (
    <div className="flex flex-col gap-4 rounded-[20px] border border-ms-border bg-ms-bg p-4 text-ms-text">
      <header className="flex items-center gap-3">
        <DayStrip selectedDate={selectedDate} onSelect={setSelectedDate} matchDates={matchDates} />
        <GradientButton className="shrink-0" disabled={courts.length === 0} onClick={() => setDialog({ open: true, prefill: { date: selectedDate } })}><Plus className="size-4" strokeWidth={3} />Ajouter un match</GradientButton>
      </header>

      {/* RGPD : engagement « joueurs prévenus » (affiché tant qu'il n'est pas accepté) */}
      <FilmingCommitmentBanner />

      <LiveMatchesBar matches={matches} onOpenDetails={(id) => setDetailsId(id)} actions={actions} config={recConfig} />

      {loading ? (
        <div className="flex items-center justify-center gap-2 rounded-[20px] border border-ms-border bg-ms-card py-16 text-sm text-ms-sub"><Loader2 className="size-4 animate-spin" />Chargement du planning…</div>
      ) : courts.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[20px] border border-ms-border bg-ms-card py-16 text-center">
          <span className="flex size-11 items-center justify-center rounded-full bg-ms-amber/12 text-[#FBBF24] ring-1 ring-ms-amber/30"><MapPin className="size-5" /></span>
          <p className="font-semibold text-ms-text">Aucun terrain ne vous a été attribué</p>
          <p className="text-xs text-ms-sub">Contactez l'administrateur Spovio pour qu'il vous attribue des terrains.</p>
        </div>
      ) : (
        <DayTimeline courts={courts} matches={matches} selectedDate={selectedDate} nowMin={nowMin} zoom={zoom}
          onZoom={(z) => setZoom(Math.min(3, Math.max(0.4, Math.round(z * 100) / 100)))}
          onOpenDetails={(id) => setDetailsId(id)}
          onOpenSlot={(s) => setDialog({ open: true, prefill: s })} />
      )}

      <AddMatchDialog courts={courts} aiCourts={aiCourts} open={dialog.open} prefill={dialog.prefill} matches={matches} onClose={() => setDialog({ open: false })} onSave={addMatch} />
      <AddMatchDialog courts={courts} aiCourts={aiCourts} open={!!editingMatch} editing={editingMatch} matches={matches} onClose={() => setEditingId(null)} onSave={saveEdit} />
      <MatchDetailsSheet match={detailsMatch} onClose={() => setDetailsId(null)} onUpdate={updateMatch} onEdit={(id) => { setDetailsId(null); setEditingId(id); }} actions={actions} config={recConfig} />
    </div>
  );
}
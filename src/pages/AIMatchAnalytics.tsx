import { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { BarChart3, Loader2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { MatchHeader } from '@/components/ai-analytics/MatchHeader';
import { AnalyticsPlayer } from '@/components/ai-analytics/PlayerSelector';
import { TabType, VISIBLE_TABS } from '@/components/ai-analytics/MetricsTabs';
import { PositionTab } from '@/components/ai-analytics/tabs/PositionTab';
import { IntensityTab } from '@/components/ai-analytics/tabs/IntensityTab';
import { ShotsTab } from '@/components/ai-analytics/tabs/ShotsTab';
import { ContributionTab } from '@/components/ai-analytics/tabs/ContributionTab';
import { ServeReturnsTab } from '@/components/ai-analytics/tabs/ServeReturnsTab';
import { TeamTab } from '@/components/ai-analytics/tabs/TeamTab';
import { SummaryTab } from '@/components/ai-analytics/tabs/SummaryTab';
import { TabErrorBoundary } from '@/components/ai-analytics/ErrorBoundary';
import { AnalyticsSkeleton } from '@/components/ai-analytics/AnalyticsSkeleton';
import { aiMatchAnalyticsService, matchPlayersService } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import type { PlayerCard } from '@/types/aiAnalytics';

/**
 * AI Match Analytics : statistiques du match calculées par le moteur de Wael
 * (spovio-dataviewV2) à partir des CSV de l'IA. Données : GET /api/ai-analytics/:videoId.
 */

function toAnalyticsPlayer(p: PlayerCard, idx: number): AnalyticsPlayer {
  const slot = p.player_slot || idx + 1;
  return {
    id: slot,
    name: String(p.player_name || `Joueur ${slot}`).toUpperCase(),
    team: p.team || (idx < 2 ? 'A' : 'B'),
    position: p.position_data?.role || '—',
    distance: p.movement_data?.distance_km ?? null,
    maxSpeed: p.movement_data?.max_speed_kmh ?? null,
    shots: p.shots_data?.total_shots ?? null,
    performanceScore: p.overall_score ?? null,
    playerId: p.player_id || `J${slot}`,
  };
}

function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return '';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  return h > 0 ? `${h}h ${m}min` : `${m}min`;
}

function formatDate(raw: string | null | undefined): string {
  if (!raw) return '';
  const d = new Date(raw.endsWith('Z') || raw.includes('+') ? raw : `${raw}Z`);
  return Number.isNaN(d.getTime())
    ? raw
    : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

const engineFromUrl = () =>
  new URLSearchParams(window.location.search).get('engine') === 'ai' ? 'ai' : 'rules';

/** Dépôt des CSV de l'IA (super admin), en attendant l'envoi automatique par le worker. */
function CsvUploadPanel({ videoId, onDone }: { videoId: string; onDone: () => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const send = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    try {
      const res = await aiMatchAnalyticsService.uploadCsv(videoId, Array.from(files));
      toast.success(`Statistiques calculées (${res.data.players_detected} joueurs détectés).`);
      onDone();
    } catch (err: any) {
      const data = err?.response?.data;
      if (data?.error === 'missing_required') {
        toast.error(`Fichiers obligatoires manquants : ${data.missing.join(', ')}`);
      } else if (data?.error === 'compute_failed') {
        toast.error('Le calcul a échoué avec ces fichiers : vérifiez qu\'ils viennent bien du même match.');
      } else if (err?.response?.status === 413) {
        toast.error('Fichiers trop volumineux.');
      } else {
        toast.error('Le dépôt a échoué.');
      }
    } finally {
      setBusy(false);
      if (input.current) input.current.value = '';
    }
  };

  return (
    <div className="mt-6 rounded-xl border border-dashed border-primary/40 bg-primary/5 p-5 text-left">
      <p className="font-semibold">Super admin : déposer les CSV de l'IA</p>
      <p className="mt-1 text-sm text-muted-foreground">
        Obligatoires : <code>players_frames</code> et <code>hits_events</code>. Conseillés : <code>all_events</code>,{' '}
        <code>rallies_selected</code>, <code>ball3d_xyz</code>, <code>serves_selected</code>… Les types sont reconnus
        automatiquement (nom puis colonnes). Les fichiers d'avant sont remplacés.
      </p>
      <input ref={input} type="file" accept=".csv,text/csv" multiple className="hidden" onChange={(e) => send(e.target.files)} />
      <Button className="mt-4" onClick={() => input.current?.click()} disabled={busy}>
        {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />}
        Choisir les fichiers CSV
      </Button>
    </div>
  );
}

export default function AIMatchAnalytics() {
  const { videoId = '' } = useParams<{ videoId: string }>();
  // joueur-choisi : ?player=N, sinon ma place J1-J4 enregistrée, sinon J1 ; un clic garde la main
  const [searchParams] = useSearchParams();
  const urlPlayer = [1, 2, 3, 4].includes(Number(searchParams.get('player'))) ? Number(searchParams.get('player')) : null;
  const [selectedPlayerId, setSelectedPlayerId] = useState<number>(urlPlayer ?? 1);
  const pickedRef = useRef<boolean>(urlPlayer != null);
  const myPlaceQuery = useQuery({
    queryKey: ['match-players', videoId],
    queryFn: () => matchPlayersService.get(videoId).then((r) => r.data),
    enabled: !!videoId,
    staleTime: 0, // joueur-fixe : ma place relue à chaque ouverture (changée dans Configuration du Match)
    retry: false,
  });
  useEffect(() => {
    const slot = myPlaceQuery.data?.my_slot;
    if (!pickedRef.current && slot) {
      pickedRef.current = true;
      setSelectedPlayerId(slot);
    }
  }, [myPlaceQuery.data]);
  const [activeTab, setActiveTab] = useState<TabType>('position');
  // analyse-navbar : la barre du site est là sauf pour les clubs et le super admin (comme DashboardLayout)
  const { user } = useAuth();
  const withNavbar = !(user?.role === 'club' || user?.role === 'super_admin');
  const engine = engineFromUrl();
  const queryClient = useQueryClient();

  const analyticsQuery = useQuery({
    queryKey: ['ai-match-analytics', videoId, engine],
    queryFn: ({ signal }) => aiMatchAnalyticsService.get(videoId, engine, signal).then((r) => r.data),
    enabled: !!videoId,
    staleTime: 5 * 60_000,
    retry: (count, err: any) => ![401, 403, 404].includes(err?.response?.status) && count < 2,
  });

  const notFound = (analyticsQuery.error as any)?.response?.status === 404;
  const noAnalytics = notFound && (analyticsQuery.error as any)?.response?.data?.error === 'no_analytics';

  const statusQuery = useQuery({
    queryKey: ['ai-match-analytics-status', videoId],
    queryFn: () => aiMatchAnalyticsService.status(videoId).then((r) => r.data),
    enabled: !!videoId && noAnalytics,
    retry: false,
  });

  // joueur-vous : « VOUS » = ma place enregistrée (Configuration du Match), pas J1 d'office
  const mySlot = myPlaceQuery.data?.my_slot ?? null;
  const playersList = useMemo(
    () => (analyticsQuery.data?.players ?? []).map(toAnalyticsPlayer).map((p) => ({ ...p, isUser: p.id === mySlot })),
    [analyticsQuery.data, mySlot],
  );
  // joueur-fixe : joueur affiché = ma place ; il se change seulement dans Configuration du Match
  const activePlayer = useMemo(
    () => playersList.find((p) => p.id === (mySlot ?? selectedPlayerId)) ?? playersList[0],
    [playersList, selectedPlayerId, mySlot],
  );

  const reload = () => {
    queryClient.invalidateQueries({ queryKey: ['ai-match-analytics', videoId] });
    queryClient.invalidateQueries({ queryKey: ['ai-match-analytics-status', videoId] });
  };

  if (analyticsQuery.isPending) return <AnalyticsSkeleton />;

  if (analyticsQuery.isError || !analyticsQuery.data?.analytics || !activePlayer) {
    const title = noAnalytics
      ? "L'analyse de ce match n'est pas encore disponible."
      : notFound
        ? 'Ce match est introuvable ou vous n\'y avez pas accès.'
        : analyticsQuery.isError
          ? 'Impossible de charger les statistiques du match.'
          : 'Aucun joueur détecté dans ce match.';
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-4">
        <div className="max-w-lg w-full text-center">
          <BarChart3 className="mx-auto h-12 w-12 text-muted-foreground/60" />
          <p className="mt-4 font-semibold">{title}</p>
          {noAnalytics && (
            <p className="mt-2 text-sm text-muted-foreground">
              Les statistiques apparaissent ici une fois l'analyse IA du match terminée.
            </p>
          )}
          {noAnalytics && statusQuery.data?.can_upload && <CsvUploadPanel videoId={videoId} onDone={reload} />}
          <Link to="/dashboard" className="mt-6 inline-block text-primary underline">Retour à mes vidéos</Link>
        </div>
      </div>
    );
  }

  const { analytics, video } = analyticsQuery.data;
  const shownTab: TabType = VISIBLE_TABS.some((t) => t.id === activeTab) ? activeTab : 'position';
  const location = [video?.court_name, video?.venue, formatDate(video?.date)].filter(Boolean).join(' • ');

  return (
    <div className={`min-h-screen bg-background text-foreground ${withNavbar ? "pt-28 sm:pt-24" : "pt-32 sm:pt-28"} pb-12`}>
      <MatchHeader
        belowNavbar={withNavbar}
        matchTitle={video?.title || `Match #${videoId}`}
        location={location}
        duration={formatDuration(video?.duration ?? analytics.duration_s)}
        activeTab={shownTab}
        onTabChange={(tab) => { setActiveTab(tab); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={`${shownTab}-${activePlayer.id}-${videoId}`}
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.25 }}
            className="w-full"
          >
            <TabErrorBoundary key={`eb-${shownTab}-${activePlayer.id}`}>
              {shownTab === 'position' && (
                <PositionTab
                  player={activePlayer}
                  players={playersList}
                  analyticsData={analytics}
                />
              )}
              {shownTab === 'intensity' && <IntensityTab player={activePlayer} analyticsData={analytics} />}
              {shownTab === 'shots' && <ShotsTab player={activePlayer} analyticsData={analytics} />}
              {shownTab === 'contribution' && <ContributionTab player={activePlayer} analyticsData={analytics} />}
              {shownTab === 'serve_returns' && <ServeReturnsTab player={activePlayer} analyticsData={analytics} />}
              {shownTab === 'team' && <TeamTab player={activePlayer} analyticsData={analytics} />}
              {shownTab === 'summary' && <SummaryTab player={activePlayer} analyticsData={analytics} />}
            </TabErrorBoundary>
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

import { useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { VISIBLE_TABS, TabType } from '@/components/ai-analytics/MetricsTabs';
import { AnalyticsPlayer } from '@/components/ai-analytics/PlayerSelector';
import { PositionTab } from '@/components/ai-analytics/tabs/PositionTab';
import { IntensityTab } from '@/components/ai-analytics/tabs/IntensityTab';
import { ShotsTab } from '@/components/ai-analytics/tabs/ShotsTab';
import { ContributionTab } from '@/components/ai-analytics/tabs/ContributionTab';
import { ServeReturnsTab } from '@/components/ai-analytics/tabs/ServeReturnsTab';
import { TeamTab } from '@/components/ai-analytics/tabs/TeamTab';
import { SummaryTab } from '@/components/ai-analytics/tabs/SummaryTab';
import { TabErrorBoundary } from '@/components/ai-analytics/ErrorBoundary';
import { aiMatchAnalyticsService } from '@/lib/api';
import type { PlayerCard } from '@/types/aiAnalytics';

/**
 * rapport-complet : tous les onglets de l'analyse IA d'un match (comme /analytics/:videoId?player=N),
 * les uns sous les autres, pour l'export PDF / HTML de la page Statistiques.
 * onReady(true) quand tout est affiché, onReady(false) si l'analyse ne se charge pas.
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

export function MatchAnalyticsReport({
  videoId,
  slot,
  onReady,
}: {
  videoId: number;
  slot: number;
  onReady: (ok: boolean) => void;
}) {
  const query = useQuery({
    queryKey: ['ai-match-analytics', String(videoId), 'rules'],
    queryFn: ({ signal }) => aiMatchAnalyticsService.get(videoId, 'rules', signal).then((r) => r.data),
    staleTime: 5 * 60_000,
    retry: 1,
  });

  const players = useMemo(
    () => (query.data?.players ?? []).map(toAnalyticsPlayer).map((p) => ({ ...p, isUser: p.id === slot })),
    [query.data, slot],
  );
  const player = players.find((p) => p.id === slot) ?? players[0];
  const analytics = query.data?.analytics;

  useEffect(() => {
    if (query.isError || (query.isSuccess && (!analytics || !player))) {
      onReady(false);
      return;
    }
    if (!query.isSuccess) return;
    // laisse le temps aux graphiques et aux animations de se dessiner
    const t = window.setTimeout(() => onReady(true), 1800);
    return () => window.clearTimeout(t);
  }, [query.isError, query.isSuccess, analytics, player, onReady]);

  if (!analytics || !player) return null;

  const renderTab = (id: TabType) => {
    switch (id) {
      case 'position':
        return <PositionTab player={player} players={players} analyticsData={analytics} />;
      case 'intensity':
        return <IntensityTab player={player} analyticsData={analytics} />;
      case 'shots':
        return <ShotsTab player={player} analyticsData={analytics} />;
      case 'contribution':
        return <ContributionTab player={player} analyticsData={analytics} />;
      case 'serve_returns':
        return <ServeReturnsTab player={player} analyticsData={analytics} />;
      case 'team':
        return <TeamTab player={player} analyticsData={analytics} />;
      case 'summary':
        return <SummaryTab player={player} analyticsData={analytics} />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-10">
      {VISIBLE_TABS.map((tab) => {
        const Icon = tab.icon;
        return (
          <section key={tab.id} className="space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-black tracking-tight border-b border-border pb-2">
              <Icon className="h-5 w-5 text-primary" />
              {tab.label}
            </h2>
            <TabErrorBoundary>{renderTab(tab.id)}</TabErrorBoundary>
          </section>
        );
      })}
    </div>
  );
}

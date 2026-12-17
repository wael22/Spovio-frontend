import { useCallback, useEffect, useState } from 'react';
import { Building2, Coins, MapPin } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Navbar from '@/components/common/Navbar';
import PlanningBoard from '@/components/organizer/PlanningBoard';
import ReplaysBoard from '@/components/organizer/ReplaysBoard';
import PlayersBoard from '@/components/organizer/PlayersBoard';
import { useAuth } from '@/hooks/useAuth';
import { organizerService, type OrganizerPlayer } from '@/lib/api';

type ClubSummary = { name: string; courts: number };

/** Bandeau d'accueil : nom de l'organisateur, club(s) des terrains attribués, solde de crédits. */
function WelcomeHeader() {
  const { user } = useAuth();
  const [clubs, setClubs] = useState<ClubSummary[] | null>(null);
  const [credits, setCredits] = useState<number | null>(null);

  useEffect(() => {
    organizerService.getMyCourts()
      .then(({ data }) => {
        const byClub = new Map<string, number>();
        data.courts.forEach((c) => byClub.set(c.club_name || 'Club', (byClub.get(c.club_name || 'Club') ?? 0) + 1));
        setClubs([...byClub].map(([name, courts]) => ({ name, courts })));
        setCredits(data.credits_balance);
      })
      .catch(() => setClubs([]));
  }, []);

  const name = (user as { name?: string } | null)?.name?.trim() || 'Organisateur';

  return (
    <div className="mb-3 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-[20px] border border-ms-border bg-ms-card px-5 py-4 text-ms-text">
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-ms-cyan">Espace organisateur</p>
        <h1 className="mt-0.5 truncate text-xl font-bold sm:text-2xl">Bienvenue, {name} 👋</h1>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-sm text-ms-sub">
          {clubs === null ? (
            <span className="h-4 w-40 animate-pulse rounded bg-ms-bg" />
          ) : clubs.length === 0 ? (
            <span className="flex items-center gap-1.5"><MapPin className="size-4" />Aucun terrain attribué pour le moment</span>
          ) : clubs.map((c) => (
            <span key={c.name} className="inline-flex items-center gap-1.5 rounded-full bg-ms-bg px-2.5 py-1 ring-1 ring-ms-border">
              <Building2 className="size-3.5 text-ms-cyan" />
              <span className="font-semibold text-ms-text">{c.name}</span>
              <span className="text-xs text-ms-muted">· {c.courts} terrain{c.courts > 1 ? 's' : ''}</span>
            </span>
          ))}
        </div>
      </div>
      {credits !== null && (
        <div className="flex items-center gap-3 rounded-[14px] bg-ms-bg px-4 py-2.5 ring-1 ring-ms-border">
          <span className="flex size-9 items-center justify-center rounded-full bg-ms-amber/12 text-[#FBBF24] ring-1 ring-ms-amber/30"><Coins className="size-4" /></span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wide text-ms-muted">Crédits</p>
            <p className="font-mono text-lg font-bold leading-5">{credits}</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OrganizerDashboard() {
  const [tab, setTab] = useState('planning');
  // « Créer un match avec ce joueur » : on passe au Planning, qui ouvre « Ajouter un match » avec le joueur
  const [matchPlayer, setMatchPlayer] = useState<{ firstName: string; lastName: string; email: string } | null>(null);
  const createMatchWith = (p: OrganizerPlayer) => {
    setMatchPlayer({ firstName: p.first_name, lastName: p.last_name, email: p.email });
    setTab('planning');
  };
  const clearMatchPlayer = useCallback(() => setMatchPlayer(null), []);

  return (
    <div className="min-h-screen bg-background">
      <Navbar title="Espace organisateur" />
      <div className="container mx-auto px-4 py-3 pb-10">
        <WelcomeHeader />
        <Tabs value={tab} onValueChange={setTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="planning">Planning</TabsTrigger>
            <TabsTrigger value="replays">Replays</TabsTrigger>
            <TabsTrigger value="players">Joueurs</TabsTrigger>
          </TabsList>
          <TabsContent value="planning" className="mt-3">
            <PlanningBoard initialPlayer={matchPlayer} onInitialPlayerUsed={clearMatchPlayer} />
          </TabsContent>
          <TabsContent value="replays" className="mt-3">
            <ReplaysBoard />
          </TabsContent>
          <TabsContent value="players" className="mt-3">
            <PlayersBoard onCreateMatch={createMatchWith} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
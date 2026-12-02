import { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { AlertTriangle, Ban, CheckCircle2, Coins, KeyRound, Loader2, MapPin, Minus, Pencil, Plus, RefreshCw, Search, Sparkles, Trash2, UserPlus, Video } from 'lucide-react';
import { organizerAdminService, type AdminOrganizer, type AvailableClub, type CreditHistoryItem } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { Switch } from '@/components/ui/switch';
const apiError = (e: unknown, fallback: string) =>
  (e as { response?: { data?: { error?: string } } })?.response?.data?.error ?? fallback;

const genPassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const arr = new Uint32Array(12);
  crypto.getRandomValues(arr);
  return Array.from(arr, (n) => chars[n % chars.length]).join('') + '!';
};

const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

/* ---------------- Création d'un organisateur ---------------- */
function CreateOrganizerDialog({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (o: AdminOrganizer) => void }) {
  const [form, setForm] = useState({ name: '', email: '', phone_number: '', password: '' });
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (open) setForm({ name: '', email: '', phone_number: '', password: genPassword() }); }, [open]);

  const submit = async () => {
    setSaving(true);
    try {
      const { data } = await organizerAdminService.create(form);
      toast.success('Organisateur créé', { description: `${data.organizer.email} — pensez à lui transmettre son mot de passe.` });
      onCreated(data.organizer);
      onClose();
    } catch (e) {
      toast.error(apiError(e, 'Erreur lors de la création'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Nouvel organisateur</DialogTitle>
          <DialogDescription>Le compte est créé actif, avec l'email déjà vérifié.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5"><Label htmlFor="o-name">Nom</Label>
            <Input id="o-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex : Open Padel King City" /></div>
          <div className="space-y-1.5"><Label htmlFor="o-email">Email</Label>
            <Input id="o-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="organisateur@exemple.com" /></div>
          <div className="space-y-1.5"><Label htmlFor="o-phone">Téléphone (optionnel)</Label>
            <Input id="o-phone" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} /></div>
          <div className="space-y-1.5"><Label htmlFor="o-pwd">Mot de passe provisoire</Label>
            <div className="flex gap-2">
              <Input id="o-pwd" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="font-mono" />
              <Button type="button" variant="outline" size="icon" title="Générer" onClick={() => setForm({ ...form, password: genPassword() })}><KeyRound className="h-4 w-4" /></Button>
            </div>
            <p className="text-xs text-muted-foreground">8 caractères minimum. Copiez-le avant de valider : il ne sera plus affiché.</p>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={submit} disabled={saving || !form.name.trim() || !form.email.trim() || form.password.length < 8}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Créer le compte
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Attribution des terrains ---------------- */
/* ---------------- Modifier un organisateur (nom, email, téléphone) ---------------- */
function EditOrganizerDialog({ organizer, onClose, onSaved }: { organizer: AdminOrganizer | null; onClose: () => void; onSaved: (o: AdminOrganizer) => void }) {
  const [form, setForm] = useState({ name: '', email: '', phone_number: '', ai_enabled: false });
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (organizer) setForm({ name: organizer.name, email: organizer.email, phone_number: organizer.phone_number ?? '', ai_enabled: !!organizer.ai_enabled }); }, [organizer]);
  const aiCourts = organizer?.courts.filter((c) => c.has_ai) ?? [];

  const submit = async () => {
    if (!organizer) return;
    setSaving(true);
    try {
      const { data } = await organizerAdminService.update(organizer.id, form);
      toast.success('Organisateur mis à jour');
      onSaved(data.organizer);
      onClose();
    } catch (e) {
      toast.error(apiError(e, 'Erreur lors de la mise à jour'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!organizer} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>Modifier l'organisateur</DialogTitle>
          <DialogDescription>Si l'email change, l'organisateur devra se connecter avec le nouvel email.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1.5"><Label htmlFor="e-name">Nom</Label>
            <Input id="e-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div className="space-y-1.5"><Label htmlFor="e-email">Email</Label>
            <Input id="e-email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div className="space-y-1.5"><Label htmlFor="e-phone">Téléphone</Label>
            <Input id="e-phone" value={form.phone_number} onChange={(e) => setForm({ ...form, phone_number: e.target.value })} /></div>

          {/* Carte Analyse IA (même principe que le club) */}
          <div className="flex items-center justify-between gap-3 p-3 rounded-xl border border-purple-500/30 bg-purple-500/5">
            <div className="space-y-0.5">
              <Label htmlFor="e-ai" className="text-sm font-medium flex items-center gap-1.5 cursor-pointer text-purple-400">
                <Sparkles className="w-4 h-4 text-purple-400" />Analyse de match par IA
              </Label>
              <p className="text-xs text-muted-foreground">
                 {aiCourts.length > 0
                  ? `Les matchs du tournoi seront analysés sur les terrains IA : ${aiCourts.map((c) => c.name).join(', ')}.`
                  : "Aucun terrain IA attribué : l'activation n'aura d'effet que sur un terrain avec l'IA."}
              </p>
            </div>
            <Switch id="e-ai" checked={form.ai_enabled} onCheckedChange={(v) => setForm({ ...form, ai_enabled: v })} />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={submit} disabled={saving || !form.name.trim() || !form.email.trim()}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Enregistrer
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Nouveau mot de passe ---------------- */
function PasswordDialog({ organizer, onClose }: { organizer: AdminOrganizer | null; onClose: () => void }) {
  const [password, setPassword] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (organizer) setPassword(genPassword()); }, [organizer]);

  const submit = async () => {
    if (!organizer) return;
    setSaving(true);
    try {
      await organizerAdminService.setPassword(organizer.id, password);
      toast.success('Mot de passe mis à jour', { description: `Transmettez-le à ${organizer.name}.` });
      onClose();
    } catch (e) {
      toast.error(apiError(e, 'Erreur lors de la mise à jour du mot de passe'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!organizer} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Nouveau mot de passe</DialogTitle>
          <DialogDescription>Pour {organizer?.name} ({organizer?.email}). L'ancien mot de passe ne fonctionnera plus.</DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label htmlFor="p-pwd">Mot de passe</Label>
          <div className="flex gap-2">
            <Input id="p-pwd" value={password} onChange={(e) => setPassword(e.target.value)} className="font-mono" />
            <Button type="button" variant="outline" size="icon" title="Générer" onClick={() => setPassword(genPassword())}><KeyRound className="h-4 w-4" /></Button>
          </div>
          <p className="text-xs text-muted-foreground">8 caractères minimum. Copiez-le avant de valider.</p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={submit} disabled={saving || password.length < 8}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Enregistrer</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Suppression (confirmation en tapant l'email) ---------------- */
function DeleteDialog({ organizer, onClose, onDeleted }: { organizer: AdminOrganizer | null; onClose: () => void; onDeleted: (id: number) => void }) {
  const [confirm, setConfirm] = useState('');
  const [saving, setSaving] = useState(false);
  useEffect(() => { setConfirm(''); }, [organizer]);

  const submit = async () => {
    if (!organizer) return;
    setSaving(true);
    try {
      await organizerAdminService.remove(organizer.id);
      toast.success('Organisateur supprimé');
      onDeleted(organizer.id);
      onClose();
    } catch (e) {
      toast.error(apiError(e, 'Erreur lors de la suppression'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!organizer} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive"><AlertTriangle className="h-5 w-5" />Supprimer l'organisateur</DialogTitle>
          <DialogDescription>
            Le compte de <span className="font-semibold text-foreground">{organizer?.name}</span>, ses matchs planifiés, ses terrains attribués et ses vidéos seront supprimés définitivement. Cette action est irréversible.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-1.5">
          <Label htmlFor="d-confirm">Pour confirmer, tapez l'email : <span className="font-mono">{organizer?.email}</span></Label>
          <Input id="d-confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder={organizer?.email} />
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button variant="destructive" onClick={submit} disabled={saving || confirm.trim().toLowerCase() !== organizer?.email.toLowerCase()}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Supprimer définitivement
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
function CourtsDialog({ organizer, onClose, onSaved }: { organizer: AdminOrganizer | null; onClose: () => void; onSaved: (o: AdminOrganizer) => void }) {
  const [clubs, setClubs] = useState<AvailableClub[]>([]);
  const [selected, setSelected] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    if (!organizer) return;
    setSelected(new Set(organizer.courts.map((c) => c.id)));
    setFilter('');
    setLoading(true);
    organizerAdminService.availableCourts()
      .then(({ data }) => setClubs(data.clubs))
      .catch((e) => toast.error(apiError(e, 'Impossible de charger les terrains')))
      .finally(() => setLoading(false));
  }, [organizer]);

  const visible = useMemo(() => {
    const q = filter.trim().toLowerCase();
    return q ? clubs.filter((c) => c.name.toLowerCase().includes(q) || c.courts.some((t) => t.name.toLowerCase().includes(q))) : clubs;
  }, [clubs, filter]);

  const toggle = (id: number) => setSelected((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });  const toggleClub = (club: AvailableClub) => setSelected((s) => {
    const n = new Set(s);
    const all = club.courts.every((c) => n.has(c.id));
    club.courts.forEach((c) => (all ? n.delete(c.id) : n.add(c.id)));
    return n;
  });

  const save = async () => {
    if (!organizer) return;
    setSaving(true);
    try {
      const { data } = await organizerAdminService.setCourts(organizer.id, [...selected]);
      toast.success('Terrains mis à jour', { description: `${data.organizer.courts.length} terrain(s) attribué(s) à ${organizer.name}` });
      onSaved(data.organizer);
      onClose();
    } catch (e) {
      toast.error(apiError(e, "Erreur lors de l'attribution"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!organizer} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[88vh] flex-col sm:max-w-[640px]">
        <DialogHeader>
          <DialogTitle>Terrains de {organizer?.name}</DialogTitle>
          <DialogDescription>Seuls les terrains équipés d'au moins une caméra sont proposés.</DialogDescription>
        </DialogHeader>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Rechercher un club ou un terrain…" className="pl-9" />
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto pr-1">
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
          ) : visible.length === 0 ? (
            <p className="py-10 text-center text-sm text-muted-foreground">Aucun terrain avec caméra trouvé.</p>
          ) : visible.map((club) => {
            const allOn = club.courts.every((c) => selected.has(c.id));
            const someOn = club.courts.some((c) => selected.has(c.id));
            return (
              <div key={club.id} className="rounded-lg border">
                <label className="flex cursor-pointer items-center gap-3 border-b bg-muted/40 px-3 py-2.5">
                  <Checkbox checked={allOn ? true : someOn ? 'indeterminate' : false} onCheckedChange={() => toggleClub(club)} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{club.name}</p>
                    {club.address && <p className="flex items-center gap-1 truncate text-xs text-muted-foreground"><MapPin className="h-3 w-3" />{club.address}</p>}
                  </div>
                  <span className="text-xs text-muted-foreground">{club.courts.filter((c) => selected.has(c.id)).length}/{club.courts.length}</span>
                </label>
                <div className="grid gap-1 p-2 sm:grid-cols-2">
                  {club.courts.map((court) => {
                    const others = court.assigned_to.filter((o) => o.id !== organizer?.id);
                    return (
                      <label key={court.id} className={cn('flex cursor-pointer items-start gap-2.5 rounded-md px-2 py-2 transition hover:bg-muted/50', selected.has(court.id) && 'bg-primary/5')}>
                        <Checkbox className="mt-0.5" checked={selected.has(court.id)} onCheckedChange={() => toggle(court.id)} />
                        <div className="min-w-0">
                          <p className="text-sm font-medium">{court.name}</p>
                          <p className="flex items-center gap-1 text-xs text-muted-foreground"><Video className="h-3 w-3" />{court.cameras} caméra{court.cameras > 1 ? 's' : ''}</p>
                          {others.length > 0 && <p className="truncate text-xs text-amber-600 dark:text-amber-400">Aussi chez : {others.map((o) => o.name).join(', ')}</p>}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
        <DialogFooter className="items-center gap-2 sm:justify-between">
          <span className="text-sm text-muted-foreground">{selected.size} terrain(s) sélectionné(s)</span>
          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose}>Annuler</Button>
            <Button onClick={save} disabled={saving || loading}>{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Enregistrer</Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Crédits ---------------- */
function CreditsDialog({ organizer, onClose, onSaved }: { organizer: AdminOrganizer | null; onClose: () => void; onSaved: (o: AdminOrganizer) => void }) {
  const [mode, setMode] = useState<'add' | 'remove'>('add');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [history, setHistory] = useState<CreditHistoryItem[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!organizer) return;
    setMode('add'); setAmount(''); setReason(''); setHistory([]);
    organizerAdminService.creditsHistory(organizer.id).then(({ data }) => setHistory(data.history)).catch(() => {});
  }, [organizer]);

  const n = Number.parseInt(amount, 10);
  const valid = Number.isInteger(n) && n > 0 && (mode === 'add' || n <= (organizer?.credits_balance ?? 0));
  const preview = organizer ? organizer.credits_balance + (valid ? (mode === 'add' ? n : -n) : 0) : 0;

  const save = async () => {
    if (!organizer || !valid) return;
    setSaving(true);
    try {
      const { data } = await organizerAdminService.changeCredits(organizer.id, mode === 'add' ? n : -n, reason);
      toast.success(mode === 'add' ? `${n} crédits attribués` : `${n} crédits retirés`, { description: `Nouveau solde : ${data.organizer.credits_balance}` });
      onSaved(data.organizer);
      onClose();
    } catch (e) {
      toast.error(apiError(e, 'Erreur lors de la mise à jour des crédits'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={!!organizer} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[460px]">
        <DialogHeader>
          <DialogTitle>Crédits de {organizer?.name}</DialogTitle>
          <DialogDescription>Solde actuel : <span className="font-semibold text-foreground">{organizer?.credits_balance ?? 0} crédits</span></DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-1 rounded-lg border p-1">
            {(['add', 'remove'] as const).map((m) => (
              <button key={m} type="button" onClick={() => setMode(m)}
                className={cn('flex h-9 items-center justify-center gap-1.5 rounded-md text-sm font-semibold transition', mode === m ? (m === 'add' ? 'bg-primary text-primary-foreground' : 'bg-destructive text-destructive-foreground') : 'text-muted-foreground hover:text-foreground')}>
                {m === 'add' ? <Plus className="h-4 w-4" /> : <Minus className="h-4 w-4" />}{m === 'add' ? 'Attribuer' : 'Retirer'}
              </button>
            ))}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-amount">Nombre de crédits</Label>
            <Input id="c-amount" type="number" min={1} inputMode="numeric" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Ex : 50" />
            <div className="flex flex-wrap gap-1.5">
              {[10, 50, 100, 500].map((v) => (<Button key={v} type="button" variant="outline" size="sm" className="h-7" onClick={() => setAmount(String(v))}>{v}</Button>))}
            </div>
            {mode === 'remove' && Number.isInteger(n) && n > (organizer?.credits_balance ?? 0) && <p className="text-xs text-destructive">Le solde ne peut pas devenir négatif.</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="c-reason">Motif (optionnel)</Label>
            <Input id="c-reason" value={reason} maxLength={300} onChange={(e) => setReason(e.target.value)} placeholder="Ex : Tournoi de décembre" />
          </div>
          <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2 text-sm">
            <span className="text-muted-foreground">Solde après opération</span>
            <span className="font-bold">{preview} crédits</span>
          </div>
          {history.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Historique</p>
              <ul className="max-h-36 space-y-1 overflow-y-auto text-sm">
                {history.map((h) => (
                  <li key={h.id} className="flex items-center gap-2">
                    <span className={cn('w-14 shrink-0 font-mono font-semibold', h.amount > 0 ? 'text-green-600 dark:text-green-400' : 'text-destructive')}>{h.amount > 0 ? `+${h.amount}` : h.amount}</span>
                    <span className="min-w-0 flex-1 truncate text-muted-foreground">{h.reason}</span>
                    <span className="shrink-0 text-xs text-muted-foreground">{fmtDate(h.created_at)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Annuler</Button>
          <Button onClick={save} disabled={!valid || saving} variant={mode === 'remove' ? 'destructive' : 'default'}>
            {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}{mode === 'add' ? 'Attribuer' : 'Retirer'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------------- Onglet principal ---------------- */
export default function OrganizersManagement() {
  const [organizers, setOrganizers] = useState<AdminOrganizer[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [courtsFor, setCourtsFor] = useState<AdminOrganizer | null>(null);
  const [creditsFor, setCreditsFor] = useState<AdminOrganizer | null>(null);
  const [editFor, setEditFor] = useState<AdminOrganizer | null>(null);
  const [passwordFor, setPasswordFor] = useState<AdminOrganizer | null>(null);
  const [deleteFor, setDeleteFor] = useState<AdminOrganizer | null>(null);
  const load = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await organizerAdminService.list();
      setOrganizers(data.organizers);
    } catch (e) {
      toast.error(apiError(e, 'Impossible de charger les organisateurs'));
    } finally {
      setLoading(false);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const upsert = (o: AdminOrganizer) => setOrganizers((list) => (list.some((x) => x.id === o.id) ? list.map((x) => (x.id === o.id ? o : x)) : [o, ...list]));

  const toggleStatus = async (o: AdminOrganizer) => {
    const next = o.status === 'suspended' ? 'active' : 'suspended';
    try {
      const { data } = await organizerAdminService.update(o.id, { status: next });
      upsert(data.organizer);
      toast.success(next === 'active' ? 'Compte réactivé' : 'Compte suspendu');
    } catch (e) {
      toast.error(apiError(e, 'Erreur lors de la mise à jour'));
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? organizers.filter((o) => [o.name, o.email, ...o.courts.map((c) => `${c.club_name} ${c.name}`)].join(' ').toLowerCase().includes(q)) : organizers;
  }, [organizers, query]);

  return (
    <Card>
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3 space-y-0">
        <div>
          <CardTitle>Organisateurs</CardTitle>
          <CardDescription>Comptes organisateurs, terrains attribués et crédits.</CardDescription>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="icon" onClick={load} title="Actualiser"><RefreshCw className={cn('h-4 w-4', loading && 'animate-spin')} /></Button>
          <Button onClick={() => setCreateOpen(true)}><UserPlus className="mr-2 h-4 w-4" />Nouvel organisateur</Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Rechercher (nom, email, club, terrain)…" className="pl-9" />
        </div>

        {loading && organizers.length === 0 ? (
          <div className="flex justify-center py-12"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
        ) : filtered.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted-foreground">{organizers.length === 0 ? 'Aucun organisateur pour le moment.' : 'Aucun résultat.'}</p>
        ) : (
          <div className="overflow-x-auto rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Organisateur</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Terrains attribués</TableHead>
                  <TableHead className="text-right">Crédits</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((o) => (
                  <TableRow key={o.id} className={cn(o.status === 'suspended' && 'opacity-60')}>
                    <TableCell>
                      <p className="font-medium">{o.name}</p>
                      <p className="text-xs text-muted-foreground">{o.email}</p>
                      <p className="text-xs text-muted-foreground">Créé le {fmtDate(o.created_at)}</p>
                      {o.ai_enabled && (
                        <Badge variant="outline" className="mt-1 border-purple-500/40 text-purple-400 text-[10px] gap-1 px-1.5 py-0">
                          <Sparkles className="w-2.5 h-2.5" />IA activée
                        </Badge>
                      )}
                    
                    </TableCell>
                    <TableCell>
                      {o.status === 'suspended'
                        ? <Badge variant="destructive">Suspendu</Badge>
                        : <Badge variant="secondary" className="bg-green-500/15 text-green-700 dark:text-green-400">Actif</Badge>}
                    </TableCell>
                    <TableCell className="max-w-[320px]">
                      {o.courts.length === 0 ? <span className="text-sm text-muted-foreground">Aucun</span> : (
                        <div className="flex flex-wrap gap-1">
                          {o.courts.map((c) => <Badge key={c.id} variant="outline" className="font-normal">{c.club_name} · {c.name}</Badge>)}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-mono font-semibold">{o.credits_balance}</TableCell>
                    <TableCell>
                      <div className="flex justify-end gap-1.5">
                        <Button variant="outline" size="sm" onClick={() => setCourtsFor(o)}><MapPin className="mr-1.5 h-3.5 w-3.5" />Terrains</Button>
                        <Button variant="outline" size="sm" onClick={() => setCreditsFor(o)}><Coins className="mr-1.5 h-3.5 w-3.5" />Crédits</Button>
                                               <Button variant="ghost" size="icon" className="h-8 w-8" title="Modifier" onClick={() => setEditFor(o)}><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" title="Nouveau mot de passe" onClick={() => setPasswordFor(o)}><KeyRound className="h-4 w-4" /></Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" title={o.status === 'suspended' ? 'Réactiver' : 'Suspendre'} onClick={() => toggleStatus(o)}>
                          {o.status === 'suspended' ? <CheckCircle2 className="h-4 w-4 text-green-600" /> : <Ban className="h-4 w-4 text-amber-600" />}
                        </Button>
                        <Button variant="ghost" size="icon" className="h-8 w-8" title="Supprimer" onClick={() => setDeleteFor(o)}><Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>

      <CreateOrganizerDialog open={createOpen} onClose={() => setCreateOpen(false)} onCreated={upsert} />
      <CourtsDialog organizer={courtsFor} onClose={() => setCourtsFor(null)} onSaved={upsert} />
      <CreditsDialog organizer={creditsFor} onClose={() => setCreditsFor(null)} onSaved={upsert} />
              <EditOrganizerDialog organizer={editFor} onClose={() => setEditFor(null)} onSaved={upsert} />
      <PasswordDialog organizer={passwordFor} onClose={() => setPasswordFor(null)} />
      <DeleteDialog organizer={deleteFor} onClose={() => setDeleteFor(null)} onDeleted={(id) => setOrganizers((list) => list.filter((x) => x.id !== id))} />
    </Card>
  );
}
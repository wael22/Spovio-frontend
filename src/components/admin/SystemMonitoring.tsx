import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import api from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    Activity, AlertTriangle, CheckCircle2, ChevronDown, ChevronRight, CircleAlert, Info, Loader2,
    Radio, RefreshCw, Server, WifiOff, XCircle,
} from 'lucide-react';
import {
    Bar, BarChart, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';

/* Surveillance : serveurs (CPU / RAM / disque), API, journal des événements, logs en direct.
   Données : /api/admin/monitoring/* (super-admin).
   Temps réel : flux SSE /api/admin/monitoring/stream (logs, événements, mesures poussés dès qu'ils arrivent). */

type Range = '1h' | '6h' | '24h' | '7d' | '30d';
const RANGES: { v: Range; label: string }[] = [
    { v: '1h', label: '1 h' }, { v: '6h', label: '6 h' }, { v: '24h', label: '24 h' }, { v: '7d', label: '7 j' }, { v: '30d', label: '30 j' },
];
const CATEGORIES: Record<string, string> = {
    email: 'Emails', securite: 'Sécurité', camera: 'Caméras', enregistrement: 'Enregistrements',
    video: 'Vidéos', ia: 'IA', backend: 'Backend', systeme: 'Serveurs',
};

/* Couleurs : séries dans un ordre fixe (palette validée daltonisme) ; états réservés aux statuts. */
const SERIES_LIGHT = ['#257de0', '#f47230', '#00b894'];
const SERIES_DARK = ['#338ced', '#e76624', '#00a888'];
const STATUS = { good: '#0aac23', warning: '#fbb315', serious: '#f18a59', critical: '#dc3c3d' };

const useDark = () => {
    const [dark, setDark] = useState(() => document.documentElement.classList.contains('dark'));
    useEffect(() => {
        const obs = new MutationObserver(() => setDark(document.documentElement.classList.contains('dark')));
        obs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
        return () => obs.disconnect();
    }, []);
    return dark;
};

const fmtTime = (iso?: string | null, withDate = false) => {
    if (!iso) return '—';
    const d = new Date(iso);
    return d.toLocaleString('fr-FR', withDate
        ? { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }
        : { hour: '2-digit', minute: '2-digit' });
};
const fmtAxis = (range: Range) => (iso: string) => {
    const d = new Date(iso);
    return range === '7d' || range === '30d'
        ? d.toLocaleString('fr-FR', { day: '2-digit', month: '2-digit', hour: '2-digit' })
        : d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
};
const ago = (iso?: string | null) => {
    if (!iso) return 'jamais';
    const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 90) return `il y a ${Math.round(s)} s`;
    if (s < 5400) return `il y a ${Math.round(s / 60)} min`;
    if (s < 172800) return `il y a ${Math.round(s / 3600)} h`;
    return `il y a ${Math.round(s / 86400)} j`;
};

/* ---------- flux temps réel (SSE) ---------- */

type StreamMsg = { kind: 'log' | 'event' | 'metric'; data: any };
type StreamStatus = 'connecting' | 'live' | 'off';

const useMonitoringStream = (enabled: boolean) => {
    const [status, setStatus] = useState<StreamStatus>(enabled ? 'connecting' : 'off');
    const listeners = useRef(new Set<(m: StreamMsg) => void>());
    const subscribe = useCallback((fn: (m: StreamMsg) => void) => {
        listeners.current.add(fn);
        return () => { listeners.current.delete(fn); };
    }, []);

    useEffect(() => {
        if (!enabled) { setStatus('off'); return; }
        let es: EventSource | null = null;
        let stopped = false;
        let last = 0;
        let timer: ReturnType<typeof setTimeout> | undefined;
        const retry = (ms: number) => { es?.close(); es = null; if (!stopped) timer = setTimeout(open, ms); };
        const open = async () => {
            if (stopped) return;
            setStatus('connecting');
            try {
                const r = await api.post('/admin/monitoring/stream-token');
                if (stopped) return;
                const base = String(api.defaults.baseURL || '/api').replace(/\/$/, '');
                es = new EventSource(`${base}/admin/monitoring/stream?token=${encodeURIComponent(r.data.token)}${last ? `&since=${last}` : ''}`);
                es.addEventListener('hello', (e: MessageEvent) => {
                    setStatus('live');
                    if (!last) { try { last = JSON.parse(e.data).seq; } catch { /* ignoré */ } }
                });
                (['log', 'event', 'metric'] as const).forEach((kind) => es!.addEventListener(kind, (e: MessageEvent) => {
                    last = Number(e.lastEventId) || last;
                    let data: any;
                    try { data = JSON.parse(e.data); } catch { return; }
                    listeners.current.forEach((fn) => fn({ kind, data }));
                }));
                es.addEventListener('bye', () => retry(300));            // fin normale (10 min) : on se reconnecte
                es.onerror = () => { setStatus('connecting'); retry(3000); };
            } catch {
                setStatus('off');
                retry(10000);
            }
        };
        open();
        return () => { stopped = true; es?.close(); if (timer) clearTimeout(timer); };
    }, [enabled]);

    return { status, subscribe };
};

const LiveBadge = ({ status }: { status: StreamStatus }) => {
    const m = status === 'live' ? { c: STATUS.good, t: 'En direct' }
        : status === 'connecting' ? { c: STATUS.warning, t: 'Connexion…' } : { c: '#9c9c9c', t: 'Temps réel arrêté' };
    return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium">
            <span className={`h-2 w-2 rounded-full ${status === 'live' ? 'animate-pulse' : ''}`} style={{ background: m.c }} />{m.t}
        </span>
    );
};

/* ---------- petits composants ---------- */

const LevelBadge = ({ level }: { level: string }) => {
    const map: Record<string, { label: string; color: string; Icon: any }> = {
        error: { label: 'Erreur', color: STATUS.critical, Icon: XCircle },
        warning: { label: 'Alerte', color: STATUS.warning, Icon: AlertTriangle },
        info: { label: 'Info', color: '#666666', Icon: Info },
        debug: { label: 'Debug', color: '#666666', Icon: Info },
    };
    const m = map[level] || map.info;
    return (
        <span className="inline-flex items-center gap-1 text-xs font-medium whitespace-nowrap">
            <m.Icon className="h-3.5 w-3.5" style={{ color: m.color }} aria-hidden />
            {m.label}
        </span>
    );
};

const Gauge = ({ label, value, detail }: { label: string; value?: number | null; detail?: string }) => {
    const v = typeof value === 'number' ? value : null;
    const color = v === null ? '#9c9c9c' : v >= 90 ? STATUS.critical : v >= 75 ? STATUS.serious : STATUS.good;
    return (
        <div>
            <div className="flex items-baseline justify-between text-xs text-muted-foreground">
                <span>{label}</span>
                <span className="font-semibold text-foreground tabular-nums">{v === null ? '—' : `${v.toFixed(0)} %`}</span>
            </div>
            <div className="mt-1 h-1.5 w-full rounded-full bg-muted overflow-hidden" role="img" aria-label={`${label} ${v ?? '—'} %`}>
                <div className="h-full rounded-full" style={{ width: `${Math.min(100, v ?? 0)}%`, background: color }} />
            </div>
            {detail && <div className="mt-0.5 text-[11px] text-muted-foreground">{detail}</div>}
        </div>
    );
};

/* Services d'un serveur regroupés : Système (systemd), Prod, Staging, Démo, Infra (conteneurs Docker). */
const SVC_OK = ['active', 'running', 'ok'];
const SVC_GROUPS = ['Système', 'Prod', 'Staging', 'Démo', 'Infra'] as const;

const groupService = (key: string): { group: string; name: string } => {
    if (!key.startsWith('docker:')) return { group: 'Système', name: key.replace(/@.*$/, '') };
    const n = key.slice(7);
    if (n.startsWith('spovio-staging-')) return { group: 'Staging', name: n.slice(15) };
    if (n.startsWith('spovio-demo-')) return { group: 'Démo', name: n.slice(12) };
    if (/^spovio-(backend|celery-.*|db|redis)$/.test(n)) return { group: 'Prod', name: n.slice(7) };
    return { group: 'Infra', name: n.replace(/^spovio-/, '') };
};

const ServicesPanel = ({ services }: { services: Record<string, string> }) => {
    const [open, setOpen] = useState(false);
    const items = Object.entries(services).map(([k, state]) => ({ ...groupService(k), key: k, state, ok: SVC_OK.includes(state) }));
    if (!items.length) return null;
    const bad = items.filter(i => !i.ok);
    const groups = SVC_GROUPS.map(g => ({ g, list: items.filter(i => i.group === g).sort((a, b) => a.name.localeCompare(b.name)) }))
        .filter(x => x.list.length);
    return (
        <div className="rounded-lg border bg-muted/30 p-3 space-y-2">
            <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-medium">
                    {bad.length === 0
                        ? <CheckCircle2 className="h-4 w-4" style={{ color: STATUS.good }} />
                        : <XCircle className="h-4 w-4" style={{ color: STATUS.critical }} />}
                    {bad.length === 0
                        ? <span>Services : tout fonctionne <span className="text-muted-foreground font-normal">({items.length}/{items.length})</span></span>
                        : <span>{bad.length} service{bad.length > 1 ? 's' : ''} en panne <span className="text-muted-foreground font-normal">sur {items.length}</span></span>}
                </div>
                <Button variant="ghost" size="sm" className="h-7 px-2 text-xs" onClick={() => setOpen(o => !o)}>
                    {open ? <ChevronDown className="h-3.5 w-3.5 mr-1" /> : <ChevronRight className="h-3.5 w-3.5 mr-1" />}
                    {open ? 'Masquer' : 'Détails'}
                </Button>
            </div>

            {/* En panne : toujours visible */}
            {bad.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                    {bad.map(i => (
                        <span key={i.key} className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs"
                            style={{ borderColor: STATUS.critical }}>
                            <XCircle className="h-3 w-3" style={{ color: STATUS.critical }} />
                            <span className="text-muted-foreground">{i.group}</span> {i.name} : <b>{i.state}</b>
                        </span>
                    ))}
                </div>
            )}

            {/* Résumé par groupe */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5">
                {groups.map(({ g, list }) => {
                    const ko = list.filter(i => !i.ok).length;
                    return (
                        <div key={g} className="rounded-md bg-background border px-2 py-1.5">
                            <div className="text-[11px] text-muted-foreground">{g}</div>
                            <div className="flex items-center gap-1.5 text-sm font-semibold tabular-nums">
                                <span className="h-2 w-2 rounded-full" style={{ background: ko ? STATUS.critical : STATUS.good }} />
                                {list.length - ko}/{list.length}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Détail */}
            {open && (
                <div className="space-y-1.5 pt-1">
                    {groups.map(({ g, list }) => (
                        <div key={g} className="flex gap-2 text-xs">
                            <div className="w-16 shrink-0 pt-0.5 text-muted-foreground">{g}</div>
                            <div className="flex flex-wrap gap-x-3 gap-y-1">
                                {list.map(i => (
                                    <span key={i.key} className="inline-flex items-center gap-1" title={`${i.key} : ${i.state}`}>
                                        <span className="h-1.5 w-1.5 rounded-full" style={{ background: i.ok ? STATUS.good : STATUS.critical }} />
                                        {i.name}{!i.ok && <b className="ml-0.5">({i.state})</b>}
                                    </span>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const ServerCard = ({ s, central }: { s: any; central: boolean }) => {
    const services: Record<string, string> = s.extra?.services || {};
    const rec = s.extra?.enregistrements_en_cours;
    const hasServices = Object.keys(services).length > 0;
    return (
        <Card className={`${s.online ? '' : 'opacity-80'} ${central && hasServices ? 'md:col-span-2' : ''}`}>
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between gap-2">
                    <CardTitle className="text-base flex items-center gap-2">
                        <Server className="h-4 w-4 text-muted-foreground" />{s.server}
                    </CardTitle>
                    {s.online
                        ? <Badge variant="outline" className="gap-1"><CheckCircle2 className="h-3.5 w-3.5" style={{ color: STATUS.good }} />En ligne</Badge>
                        : <Badge variant="outline" className="gap-1"><WifiOff className="h-3.5 w-3.5" style={{ color: STATUS.critical }} />Hors ligne</Badge>}
                </div>
                <CardDescription className="text-xs flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{central ? 'Serveur central (backend)' : 'Agent'} · mesure {ago(s.ts)}</span>
                    {rec != null && <span>· {rec} enregistrement{rec > 1 ? 's' : ''} en cours</span>}
                    {s.extra?.backend_mem_mb != null && <span>· backend {s.extra.backend_mem_mb} Mo</span>}
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                <div className="grid grid-cols-3 gap-3">
                    <Gauge label="CPU" value={s.cpu} detail={s.load1 != null ? `charge ${s.load1}` : undefined} />
                    <Gauge label="RAM" value={s.ram} detail={s.ram_total_mb ? `${(s.ram_used_mb / 1024).toFixed(1)} / ${(s.ram_total_mb / 1024).toFixed(1)} Go` : undefined} />
                    <Gauge label="Disque" value={s.disk} detail={s.disk_total_gb ? `${s.disk_used_gb} / ${s.disk_total_gb} Go` : undefined} />
                </div>
                {hasServices && <ServicesPanel services={services} />}
            </CardContent>
        </Card>
    );
};

/* Infobulle des graphiques : valeurs en texte, pastille de couleur à côté. */
const ChartTip = ({ active, payload, label, unit, labelFmt }: any) => {
    if (!active || !payload?.length) return null;
    return (
        <div className="rounded-md border bg-background px-3 py-2 text-xs shadow-md">
            <div className="mb-1 font-medium">{labelFmt ? labelFmt(label) : label}</div>
            {payload.map((p: any) => (
                <div key={p.dataKey} className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: p.color }} />
                    <span className="text-muted-foreground">{p.name}</span>
                    <span className="ml-auto font-semibold tabular-nums">{p.value ?? '—'}{unit || ''}</span>
                </div>
            ))}
        </div>
    );
};

const ChartCard = ({ title, description, children, empty }: any) => (
    <Card>
        <CardHeader className="pb-2">
            <CardTitle className="text-sm">{title}</CardTitle>
            {description && <CardDescription className="text-xs">{description}</CardDescription>}
        </CardHeader>
        <CardContent className="h-64">
            {empty ? <div className="h-full flex items-center justify-center text-sm text-muted-foreground">Pas encore de données sur cette période</div> : children}
        </CardContent>
    </Card>
);

/* ---------- composant principal ---------- */

const SystemMonitoring: React.FC = () => {
    const dark = useDark();
    const series = dark ? SERIES_DARK : SERIES_LIGHT;
    const grid = dark ? '#303030' : '#e7e7e7';
    const ink2 = dark ? '#9c9c9c' : '#666666';

    const [range, setRange] = useState<Range>('24h');
    const [live, setLive] = useState(true);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [overview, setOverview] = useState<any>(null);
    const [metrics, setMetrics] = useState<any>(null);
    const [apiStats, setApiStats] = useState<any>(null);
    const [server, setServer] = useState<string>('');
    const [tab, setTab] = useState('graphiques');
    const [eventsTick, setEventsTick] = useState(0);
    const { status, subscribe } = useMonitoringStream(live);

    const loadMain = useCallback(async () => {
        try {
            const [o, m, a] = await Promise.all([
                api.get('/admin/monitoring/overview'),
                api.get('/admin/monitoring/metrics', { params: { range } }),
                api.get('/admin/monitoring/api-stats', { params: { range } }),
            ]);
            setOverview(o.data); setMetrics(m.data); setApiStats(a.data); setError('');
            setServer((cur) => cur || o.data.server_name);
        } catch (e: any) {
            setError(e?.response?.data?.error || 'Impossible de charger la surveillance');
        } finally {
            setLoading(false);
        }
    }, [range]);

    useEffect(() => { loadMain(); }, [loadMain]);
    // graphiques : rechargés chaque minute (une mesure par minute) ; 30 s si le temps réel est coupé
    useEffect(() => {
        const t = setInterval(loadMain, status === 'live' ? 60000 : 30000);
        return () => clearInterval(t);
    }, [status, loadMain]);

    // temps réel : cartes des serveurs mises à jour à chaque mesure, compteurs et journal à chaque événement
    const reloadSoon = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
    useEffect(() => subscribe((m) => {
        if (m.kind === 'metric') {
            setOverview((o: any) => {
                if (!o) return o;
                const others = (o.servers || []).filter((s: any) => s.server !== m.data.server);
                const prev = (o.servers || []).find((s: any) => s.server === m.data.server) || {};
                return { ...o, servers: [...others, { ...prev, ...m.data, extra: { ...(prev.extra || {}), ...(m.data.extra || {}) }, online: true }]
                    .sort((a: any, b: any) => (a.server !== o.server_name ? 1 : 0) - (b.server !== o.server_name ? 1 : 0) || a.server.localeCompare(b.server)) };
            });
        } else if (m.kind === 'event' && (m.data.level === 'error' || m.data.level === 'warning' || m.data.category === 'securite')) {
            if (reloadSoon.current) clearTimeout(reloadSoon.current);
            reloadSoon.current = setTimeout(async () => {          // regroupe une rafale d'événements en un seul rechargement
                try { const o = await api.get('/admin/monitoring/overview'); setOverview(o.data); } catch { /* ignoré */ }
                setEventsTick((n) => n + 1);
            }, 2500);
        }
    }), [subscribe]);

    const serverSeries = useMemo(() => (metrics?.series?.[server] || []), [metrics, server]);
    const servers: string[] = useMemo(() => (overview?.servers || []).map((s: any) => s.server), [overview]);
    const axis = fmtAxis(range);
    const openErrors = overview?.open_events?.by_level?.error || 0;
    const openWarnings = overview?.open_events?.by_level?.warning || 0;

    if (loading) {
        return <div className="flex items-center justify-center py-16"><Loader2 className="h-6 w-6 animate-spin" /></div>;
    }

    return (
        <div className="space-y-6">
            {/* Filtres : une seule ligne au-dessus de tout */}
            <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-primary" />
                    <h2 className="text-lg font-semibold">Surveillance</h2>
                </div>
                <div className="ml-auto flex flex-wrap items-center gap-2">
                    <div className="inline-flex rounded-md border p-0.5" role="group" aria-label="Période">
                        {RANGES.map((r) => (
                            <Button key={r.v} size="sm" variant={range === r.v ? 'default' : 'ghost'} className="h-7 px-2.5"
                                onClick={() => setRange(r.v)}>{r.label}</Button>
                        ))}
                    </div>
                    <LiveBadge status={status} />
                    <label className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Switch checked={live} onCheckedChange={setLive} /><Radio className="h-4 w-4" />Temps réel
                    </label>
                    <Button size="sm" variant="outline" onClick={loadMain}><RefreshCw className="h-4 w-4 mr-1.5" />Actualiser</Button>
                </div>
            </div>

            {error && (
                <Card className="border-destructive"><CardContent className="py-3 text-sm flex items-center gap-2">
                    <CircleAlert className="h-4 w-4" style={{ color: STATUS.critical }} />{error}
                </CardContent></Card>
            )}

            {/* Chiffres clés */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                <Card><CardContent className="pt-4">
                    <div className="text-xs text-muted-foreground flex items-center gap-1"><XCircle className="h-3.5 w-3.5" style={{ color: STATUS.critical }} />Erreurs non traitées</div>
                    <div className="text-2xl font-semibold tabular-nums">{openErrors}</div>
                </CardContent></Card>
                <Card><CardContent className="pt-4">
                    <div className="text-xs text-muted-foreground flex items-center gap-1"><AlertTriangle className="h-3.5 w-3.5" style={{ color: STATUS.warning }} />Alertes non traitées</div>
                    <div className="text-2xl font-semibold tabular-nums">{openWarnings}</div>
                </CardContent></Card>
                <Card><CardContent className="pt-4">
                    <div className="text-xs text-muted-foreground">Erreurs sur 24 h</div>
                    <div className="text-2xl font-semibold tabular-nums">{overview?.errors_24h ?? 0}</div>
                </CardContent></Card>
                <Card><CardContent className="pt-4">
                    <div className="text-xs text-muted-foreground mb-1">Services du backend</div>
                    <div className="flex flex-wrap gap-1.5">
                        {Object.entries(overview?.health || {}).map(([k, v]: any) => (
                            <Badge key={k} variant="outline" className="gap-1" title={String(v)}>
                                {v === 'ok' ? <CheckCircle2 className="h-3 w-3" style={{ color: STATUS.good }} />
                                    : <XCircle className="h-3 w-3" style={{ color: STATUS.critical }} />}
                                {k.replace(/_/g, ' ')}
                            </Badge>
                        ))}
                    </div>
                </CardContent></Card>
            </div>

            {/* Serveurs */}
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {(overview?.servers || []).map((s: any) => (
                    <ServerCard key={s.server} s={s} central={s.server === overview?.server_name} />
                ))}
            </div>

            <Tabs value={tab} onValueChange={setTab}>
                <TabsList>
                    <TabsTrigger value="graphiques">Graphiques</TabsTrigger>
                    <TabsTrigger value="journal">
                        Journal{openErrors + openWarnings > 0 && <Badge variant="destructive" className="ml-1.5 h-5 px-1.5">{openErrors + openWarnings}</Badge>}
                    </TabsTrigger>
                    <TabsTrigger value="logs">Logs en direct</TabsTrigger>
                </TabsList>

                {/* ---------- Graphiques ---------- */}
                <TabsContent value="graphiques" className="mt-4 space-y-4">
                    <div className="flex items-center gap-2 text-sm">
                        <span className="text-muted-foreground">Serveur</span>
                        <Select value={server} onValueChange={setServer}>
                            <SelectTrigger className="h-8 w-48"><SelectValue /></SelectTrigger>
                            <SelectContent>{servers.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                        </Select>
                    </div>
                    <div className="grid gap-4 lg:grid-cols-2">
                        <ChartCard title={`CPU, RAM et disque (%) — ${server}`} description="Moyenne par intervalle" empty={!serverSeries.length}>
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={serverSeries} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
                                    <CartesianGrid stroke={grid} vertical={false} />
                                    <XAxis dataKey="t" tickFormatter={axis} tick={{ fill: ink2, fontSize: 11 }} stroke={grid} minTickGap={24} />
                                    <YAxis domain={[0, 100]} tick={{ fill: ink2, fontSize: 11 }} stroke={grid} unit="%" />
                                    <Tooltip content={<ChartTip unit=" %" labelFmt={(l: string) => fmtTime(l, true)} />} />
                                    <Legend wrapperStyle={{ fontSize: 12, color: ink2 }} />
                                    <Line type="monotone" dataKey="cpu" name="CPU" stroke={series[0]} strokeWidth={2} dot={false} connectNulls />
                                    <Line type="monotone" dataKey="ram" name="RAM" stroke={series[1]} strokeWidth={2} dot={false} connectNulls />
                                    <Line type="monotone" dataKey="disk" name="Disque" stroke={series[2]} strokeWidth={2} dot={false} connectNulls />
                                </LineChart>
                            </ResponsiveContainer>
                        </ChartCard>

                        <ChartCard title="Requêtes de l'API" description={`${apiStats?.totals?.requetes ?? 0} requêtes · temps moyen ${apiStats?.totals?.temps_moyen_ms ?? 0} ms`}
                            empty={!apiStats?.series?.length}>
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={apiStats?.series || []} margin={{ top: 8, right: 12, bottom: 0, left: -12 }} barCategoryGap={2}>
                                    <CartesianGrid stroke={grid} vertical={false} />
                                    <XAxis dataKey="t" tickFormatter={axis} tick={{ fill: ink2, fontSize: 11 }} stroke={grid} minTickGap={24} />
                                    <YAxis allowDecimals={false} tick={{ fill: ink2, fontSize: 11 }} stroke={grid} />
                                    <Tooltip content={<ChartTip labelFmt={(l: string) => fmtTime(l, true)} />} cursor={{ fill: grid, opacity: 0.4 }} />
                                    <Bar dataKey="requetes" name="Requêtes" fill={series[0]} radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </ChartCard>

                        <ChartCard title="Erreurs de l'API" description={`${apiStats?.totals?.erreurs_5xx ?? 0} erreurs serveur (5xx) · ${apiStats?.totals?.erreurs_4xx ?? 0} refus (4xx)`}
                            empty={!apiStats?.series?.length}>
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={apiStats?.series || []} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
                                    <CartesianGrid stroke={grid} vertical={false} />
                                    <XAxis dataKey="t" tickFormatter={axis} tick={{ fill: ink2, fontSize: 11 }} stroke={grid} minTickGap={24} />
                                    <YAxis allowDecimals={false} tick={{ fill: ink2, fontSize: 11 }} stroke={grid} />
                                    <Tooltip content={<ChartTip labelFmt={(l: string) => fmtTime(l, true)} />} />
                                    <Legend wrapperStyle={{ fontSize: 12, color: ink2 }} />
                                    <Line type="monotone" dataKey="erreurs_5xx" name="Erreurs serveur (5xx)" stroke={series[0]} strokeWidth={2} dot={false} />
                                    <Line type="monotone" dataKey="erreurs_4xx" name="Refus (4xx)" stroke={series[1]} strokeWidth={2} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </ChartCard>

                        <ChartCard title="Temps de réponse de l'API (ms)" empty={!apiStats?.series?.length}>
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={apiStats?.series || []} margin={{ top: 8, right: 12, bottom: 0, left: -4 }}>
                                    <CartesianGrid stroke={grid} vertical={false} />
                                    <XAxis dataKey="t" tickFormatter={axis} tick={{ fill: ink2, fontSize: 11 }} stroke={grid} minTickGap={24} />
                                    <YAxis tick={{ fill: ink2, fontSize: 11 }} stroke={grid} />
                                    <Tooltip content={<ChartTip unit=" ms" labelFmt={(l: string) => fmtTime(l, true)} />} />
                                    <Legend wrapperStyle={{ fontSize: 12, color: ink2 }} />
                                    <Line type="monotone" dataKey="temps_moyen_ms" name="Moyen" stroke={series[0]} strokeWidth={2} dot={false} />
                                    <Line type="monotone" dataKey="temps_max_ms" name="Maximum" stroke={series[1]} strokeWidth={2} dot={false} />
                                </LineChart>
                            </ResponsiveContainer>
                        </ChartCard>
                    </div>

                    <div className="grid gap-4 lg:grid-cols-2">
                        <RouteTable title="Routes avec le plus d'erreurs" rows={apiStats?.plus_d_erreurs || []} cols="erreurs" />
                        <RouteTable title="Routes les plus lentes (temps moyen)" rows={apiStats?.plus_lentes || []} cols="lentes" />
                    </div>
                </TabsContent>

                {/* ---------- Journal ---------- */}
                <TabsContent value="journal" className="mt-4">
                    <EventJournal servers={servers} range={range} series={series} grid={grid} ink2={ink2} onChange={loadMain} tick={eventsTick} />
                </TabsContent>

                {/* ---------- Logs en direct ---------- */}
                <TabsContent value="logs" className="mt-4">
                    <LiveLogs active={tab === 'logs'} defaultServer={overview?.server_name} subscribe={subscribe} streamLive={status === 'live'} />
                </TabsContent>
            </Tabs>
        </div>
    );
};

const RouteTable = ({ title, rows, cols }: { title: string; rows: any[]; cols: 'erreurs' | 'lentes' }) => (
    <Card>
        <CardHeader className="pb-2"><CardTitle className="text-sm">{title}</CardTitle></CardHeader>
        <CardContent>
            {!rows.length ? <div className="text-sm text-muted-foreground py-4">Rien à signaler sur cette période</div> : (
                <table className="w-full text-xs">
                    <thead className="text-muted-foreground"><tr className="text-left">
                        <th className="py-1 font-medium">Route</th>
                        <th className="py-1 font-medium text-right">Appels</th>
                        {cols === 'erreurs'
                            ? <><th className="py-1 font-medium text-right">5xx</th><th className="py-1 font-medium text-right">4xx</th></>
                            : <><th className="py-1 font-medium text-right">Moyen</th><th className="py-1 font-medium text-right">Max</th></>}
                    </tr></thead>
                    <tbody>
                        {rows.map((r) => (
                            <tr key={r.route} className="border-t">
                                <td className="py-1 pr-2 font-mono break-all">{r.route}</td>
                                <td className="py-1 text-right tabular-nums">{r.count}</td>
                                {cols === 'erreurs'
                                    ? <><td className="py-1 text-right tabular-nums">{r.err5}</td><td className="py-1 text-right tabular-nums">{r.err4}</td></>
                                    : <><td className="py-1 text-right tabular-nums">{r.temps_moyen_ms} ms</td><td className="py-1 text-right tabular-nums">{r.max_ms} ms</td></>}
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </CardContent>
    </Card>
);

/* ---------- Journal des événements ---------- */

const ALL = 'tous';

const EventJournal = ({ servers, range, series, grid, ink2, onChange, tick }: any) => {
    const [level, setLevel] = useState(ALL);
    const [category, setCategory] = useState(ALL);
    const [server, setServer] = useState(ALL);
    const [state, setState] = useState('false');
    const [q, setQ] = useState('');
    const [page, setPage] = useState(1);
    const [data, setData] = useState<any>(null);
    const [open, setOpen] = useState<number | null>(null);
    const [busy, setBusy] = useState(false);

    const params = useMemo(() => {
        const p: any = { page, range };
        if (level !== ALL) p.level = level;
        if (category !== ALL) p.category = category;
        if (server !== ALL) p.server = server;
        if (state !== ALL) p.resolved = state;
        if (q.trim()) p.q = q.trim();
        return p;
    }, [level, category, server, state, q, page, range]);

    const load = useCallback(async () => {
        try {
            const r = await api.get('/admin/monitoring/events', { params });
            setData(r.data);
        } catch { /* l'erreur est affichée en haut */ }
    }, [params]);

    useEffect(() => { const t = setTimeout(load, q ? 300 : 0); return () => clearTimeout(t); }, [load, q]);
    useEffect(() => { setPage(1); }, [level, category, server, state, q, range]);
    useEffect(() => { if (tick && page === 1) load(); }, [tick]);   // nouvel événement en temps réel

    const resolve = async (id: number, reopen = false) => {
        setBusy(true);
        try { await api.post(`/admin/monitoring/events/${id}/resolve`, { reopen }); await load(); onChange(); } finally { setBusy(false); }
    };
    const resolveAll = async () => {
        if (!window.confirm('Marquer comme traités tous les événements affichés par ces filtres ?')) return;
        setBusy(true);
        try {
            await api.post('/admin/monitoring/events/resolve-all', {
                category: category !== ALL ? category : undefined, level: level !== ALL ? level : undefined,
                server: server !== ALL ? server : undefined,
            });
            await load(); onChange();
        } finally { setBusy(false); }
    };

    const byCat = (data?.par_categorie_7j || []).map((c: any) => ({ ...c, label: CATEGORIES[c.categorie] || c.categorie }));

    return (
        <div className="space-y-4">
            {byCat.length > 0 && (
                <ChartCard title="Erreurs et alertes par catégorie (7 derniers jours)">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={byCat} layout="vertical" margin={{ top: 4, right: 16, bottom: 0, left: 24 }} barCategoryGap={6}>
                            <CartesianGrid stroke={grid} horizontal={false} />
                            <XAxis type="number" allowDecimals={false} tick={{ fill: ink2, fontSize: 11 }} stroke={grid} />
                            <YAxis type="category" dataKey="label" tick={{ fill: ink2, fontSize: 12 }} stroke={grid} width={100} />
                            <Tooltip content={<ChartTip />} cursor={{ fill: grid, opacity: 0.4 }} />
                            <Legend wrapperStyle={{ fontSize: 12, color: ink2 }} />
                            <Bar dataKey="erreurs" name="Erreurs" stackId="a" fill={series[0]} stroke="var(--background, #fff)" strokeWidth={2} />
                            <Bar dataKey="alertes" name="Alertes" stackId="a" fill={series[1]} stroke="var(--background, #fff)" strokeWidth={2} radius={[0, 4, 4, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </ChartCard>
            )}

            <div className="flex flex-wrap items-center gap-2">
                <Filter value={state} onChange={setState} items={[[ALL, 'Tous'], ['false', 'Non traités'], ['true', 'Traités']]} w="w-32" />
                <Filter value={level} onChange={setLevel} items={[[ALL, 'Toutes gravités'], ['error', 'Erreurs'], ['warning', 'Alertes'], ['info', 'Infos']]} w="w-36" />
                <Filter value={category} onChange={setCategory} items={[[ALL, 'Toutes catégories'], ...Object.entries(CATEGORIES)]} w="w-44" />
                <Filter value={server} onChange={setServer} items={[[ALL, 'Tous serveurs'], ...servers.map((s: string) => [s, s])]} w="w-40" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher (email, session…)" className="h-8 w-56" />
                <Button size="sm" variant="outline" className="ml-auto" disabled={busy || !data?.total} onClick={resolveAll}>
                    <CheckCircle2 className="h-4 w-4 mr-1.5" />Tout marquer traité
                </Button>
            </div>

            <Card>
                <CardContent className="p-0">
                    {!data ? <div className="py-10 flex justify-center"><Loader2 className="h-5 w-5 animate-spin" /></div>
                        : !data.events.length ? <div className="py-10 text-center text-sm text-muted-foreground">Aucun événement pour ces filtres 🎉</div>
                            : (
                                <div className="divide-y">
                                    {data.events.map((e: any) => (
                                        <div key={e.id} className={e.resolved ? 'opacity-60' : ''}>
                                            <button type="button" className="w-full text-left px-4 py-2.5 hover:bg-muted/50 flex items-start gap-3"
                                                onClick={() => setOpen(open === e.id ? null : e.id)} aria-expanded={open === e.id}>
                                                {open === e.id ? <ChevronDown className="h-4 w-4 mt-0.5 shrink-0" /> : <ChevronRight className="h-4 w-4 mt-0.5 shrink-0" />}
                                                <div className="w-28 shrink-0 text-xs text-muted-foreground tabular-nums">{fmtTime(e.last_seen_at, true)}</div>
                                                <div className="w-16 shrink-0"><LevelBadge level={e.level} /></div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="text-sm break-words">{e.title}</div>
                                                    <div className="mt-0.5 flex flex-wrap gap-1.5 text-[11px] text-muted-foreground">
                                                        <span>{CATEGORIES[e.category] || e.category}</span>·<span>{e.server}</span>
                                                        {e.user_email && <>·<span>{e.user_email}</span></>}
                                                        {e.resolved && <>·<span>traité</span></>}
                                                    </div>
                                                </div>
                                                {e.count > 1 && <Badge variant="secondary" className="shrink-0 tabular-nums">×{e.count}</Badge>}
                                            </button>
                                            {open === e.id && (
                                                <div className="px-11 pb-3 space-y-2">
                                                    <div className="text-xs text-muted-foreground">
                                                        1re fois {fmtTime(e.created_at, true)} · dernière fois {fmtTime(e.last_seen_at, true)} · {e.count} fois
                                                    </div>
                                                    {e.message && e.message !== e.title && (
                                                        <pre className="max-h-72 overflow-auto rounded-md bg-muted p-3 text-xs whitespace-pre-wrap break-words">{e.message}</pre>
                                                    )}
                                                    {e.details && (
                                                        <pre className="rounded-md bg-muted p-3 text-xs whitespace-pre-wrap break-words">{JSON.stringify(e.details, null, 2)}</pre>
                                                    )}
                                                    <Button size="sm" variant={e.resolved ? 'outline' : 'default'} disabled={busy} onClick={() => resolve(e.id, e.resolved)}>
                                                        {e.resolved ? 'Rouvrir' : 'Marquer traité'}
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                </CardContent>
            </Card>

            {data && data.pages > 1 && (
                <div className="flex items-center justify-center gap-3 text-sm">
                    <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Précédent</Button>
                    <span className="text-muted-foreground">Page {data.page} / {data.pages} · {data.total} événements</span>
                    <Button size="sm" variant="outline" disabled={page >= data.pages} onClick={() => setPage(page + 1)}>Suivant</Button>
                </div>
            )}
        </div>
    );
};

const Filter = ({ value, onChange, items, w }: { value: string; onChange: (v: string) => void; items: any[]; w: string }) => (
    <Select value={value} onValueChange={onChange}>
        <SelectTrigger className={`h-8 ${w}`}><SelectValue /></SelectTrigger>
        <SelectContent>{items.map(([v, l]: any) => <SelectItem key={v} value={v}>{l}</SelectItem>)}</SelectContent>
    </Select>
);

/* ---------- Logs en direct ---------- */

const LEVEL_ORDER: Record<string, number> = { debug: 0, info: 1, warning: 2, error: 3 };

const LiveLogs = ({ active, defaultServer, subscribe, streamLive }: {
    active: boolean; defaultServer?: string; subscribe: (fn: (m: StreamMsg) => void) => () => void; streamLive: boolean;
}) => {
    const [server, setServer] = useState(defaultServer || '');
    const [servers, setServers] = useState<string[]>([]);
    const [level, setLevel] = useState('info');
    const [q, setQ] = useState('');
    const [lines, setLines] = useState<any[]>([]);
    const [paused, setPaused] = useState(false);

    const load = useCallback(async () => {
        try {
            const r = await api.get('/admin/monitoring/logs', { params: { server: server || undefined, level, q: q.trim() || undefined, limit: 500 } });
            setLines(r.data.lines || []); setServers(r.data.servers || []);
            if (!server) setServer(r.data.server);
        } catch { /* ignoré */ }
    }, [server, level, q]);

    // historique au changement de filtre ; ensuite le flux temps réel ajoute chaque nouvelle ligne
    useEffect(() => { if (active) load(); }, [active, load]);
    useEffect(() => {
        if (!active || paused || streamLive) return;
        const t = setInterval(load, 5000);                       // secours si le temps réel est coupé
        return () => clearInterval(t);
    }, [active, paused, streamLive, load]);
    useEffect(() => {
        if (!active || paused) return;
        const ql = q.trim().toLowerCase();
        return subscribe((m) => {
            if (m.kind !== 'log') return;
            const l = m.data;
            if (server && l.server !== server) return;
            if ((LEVEL_ORDER[l.level] ?? 1) < (LEVEL_ORDER[level] ?? 1)) return;
            if (ql && !String(l.message).toLowerCase().includes(ql) && !String(l.logger || '').toLowerCase().includes(ql)) return;
            setLines((cur) => [l, ...cur].slice(0, 1000));
        });
    }, [active, paused, server, level, q, subscribe]);

    const color = (l: string) => l === 'error' ? STATUS.critical : l === 'warning' ? '#b07a00' : undefined;

    return (
        <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
                <Filter value={server || ''} onChange={setServer} items={servers.map((s) => [s, s])} w="w-40" />
                <Filter value={level} onChange={setLevel} items={[['debug', 'Tout'], ['info', 'Info et plus'], ['warning', 'Alertes et erreurs'], ['error', 'Erreurs']]} w="w-44" />
                <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher dans les logs" className="h-8 w-64" />
                <Button size="sm" variant="outline" onClick={() => setPaused(!paused)}>{paused ? 'Reprendre' : 'Pause'}</Button>
                <span className="text-xs text-muted-foreground ml-auto">
                    {paused ? 'En pause' : streamLive ? 'En direct : chaque ligne apparaît dès qu\'elle est écrite' : 'Mise à jour toutes les 5 s'} · {lines.length} lignes (les plus récentes en haut)
                </span>
            </div>
            <Card>
                <CardContent className="p-0">
                    <div className="max-h-[560px] overflow-auto font-mono text-xs">
                        {!lines.length ? <div className="p-6 text-center text-muted-foreground font-sans text-sm">Aucune ligne</div>
                            : lines.map((l, i) => (
                                <div key={i} className="flex gap-3 px-3 py-1 border-b border-border/50 hover:bg-muted/40">
                                    <span className="shrink-0 text-muted-foreground tabular-nums">{fmtTime(l.ts, true)}</span>
                                    <span className="shrink-0 w-14 uppercase font-semibold" style={{ color: color(l.level) }}>{l.level}</span>
                                    <span className="shrink-0 max-w-[180px] truncate text-muted-foreground" title={l.logger}>{l.logger}</span>
                                    <span className="whitespace-pre-wrap break-all">{l.message}</span>
                                </div>
                            ))}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
};

export default SystemMonitoring;
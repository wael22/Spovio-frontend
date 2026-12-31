import { useCallback, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import {
  BarChart3, Check, FileCode2, FileText, CheckCircle2, ChevronDown, Clock, Download, Loader2, MapPin, Search,
  Sparkles, Target, TrendingDown, TrendingUp, UserCheck, Video, X,
} from "lucide-react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { aiMatchAnalyticsService, getVideoThumbnailUrl, PlayerMatchSummary } from "@/lib/api";
import { exportElementToHtml, exportElementToPdf } from "@/lib/exportStatsPdf";
import { MatchAnalyticsReport } from "@/components/ai-analytics/MatchAnalyticsReport";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import heroCourtImg from "@/assets/hero-padel-court.jpg";

/**
 * Page Statistiques (présentation de la démo, données réelles du moteur de Wael).
 * Seuls les matchs analysés où le joueur s'est identifié (J1 à J4) sont pris en compte.
 * Les objectifs sont calculés à partir de ses propres chiffres, pas écrits en dur.
 */
type MetricKey = "overall_score" | "max_speed_kmh" | "net_presence_pct" | "shots" | "coverage_pct" | "shot_speed_max_kmh";

const METRICS: { id: MetricKey; label: string; unit: string }[] = [
  { id: "overall_score", label: "Score global", unit: "/100" },
  { id: "max_speed_kmh", label: "Vitesse de pointe", unit: "km/h" },
  { id: "net_presence_pct", label: "Présence au filet", unit: "%" },
  { id: "shots", label: "Volume de frappes", unit: "frappes" },
  { id: "coverage_pct", label: "Surface couverte", unit: "%" },
  { id: "shot_speed_max_kmh", label: "Frappe la plus rapide", unit: "km/h" },
];

const fmt = (v: number | null | undefined, digits = 1) =>
  v == null ? "—" : v.toLocaleString("fr-FR", { maximumFractionDigits: digits });

const fmtDate = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }) : "";

const fmtDuration = (s: number | null) => {
  if (!s) return "";
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = Math.floor(s % 60);
  return h ? `${h}h${String(m).padStart(2, "0")}` : `${m}:${String(sec).padStart(2, "0")}`;
};

type Objective = {
  title: string; tag: string; tagClass: string; unit: string;
  current: number; target: number; maintain: boolean; improved: boolean | null;
};

/** 3 objectifs calculés : un peu au-dessus du niveau du match choisi, ou « maintien » s'il est déjà très haut. */
function buildObjectives(m: PlayerMatchSummary, history: PlayerMatchSummary[], prev?: PlayerMatchSummary): Objective[] {
  const out: Objective[] = [];
  const cmp = (key: keyof PlayerMatchSummary["metrics"]) => {
    const a = m.metrics[key], b = prev?.metrics[key];
    return a == null || b == null ? null : a > b;
  };

  const speed = m.metrics.max_speed_kmh;
  if (speed != null) {
    const best = Math.max(speed, ...history.map((h) => h.metrics.max_speed_kmh ?? 0));
    out.push({
      title: "Augmenter la vitesse de pointe", tag: "Physique",
      tagClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25",
      unit: "km/h", current: speed, target: Math.round((best + 1) * 10) / 10, maintain: false, improved: cmp("max_speed_kmh"),
    });
  }

  const fs = m.metrics.first_serve_pct;
  if (fs != null && (m.metrics.serve_total ?? 0) > 0) {
    const target = Math.min(90, Math.ceil((fs + 10) / 5) * 5);
    out.push({
      title: "Régularité au premier service", tag: fs >= 90 ? "Maintien" : "Service",
      tagClass: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/25",
      unit: "%", current: fs, target: Math.max(target, fs), maintain: fs >= 90, improved: cmp("first_serve_pct"),
    });
  } else if (m.metrics.points_won_pct != null) {
    const pw = m.metrics.points_won_pct;
    const target = Math.min(80, Math.ceil((pw + 10) / 5) * 5);
    out.push({
      title: "Points gagnés par l'équipe", tag: pw >= 80 ? "Maintien" : "Équipe",
      tagClass: "bg-sky-500/15 text-sky-600 dark:text-sky-400 border-sky-500/25",
      unit: "%", current: pw, target: Math.max(target, pw), maintain: pw >= 80, improved: cmp("points_won_pct"),
    });
  }

  const net = m.metrics.net_presence_pct;
  if (net != null) {
    const target = Math.min(70, Math.ceil((net + 10) / 5) * 5);
    out.push({
      title: "Présence au filet", tag: net >= 70 ? "Maintien" : "Tactique",
      tagClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
      unit: "%", current: net, target: Math.max(target, net), maintain: net >= 70, improved: cmp("net_presence_pct"),
    });
  }
  return out;
}

export default function PlayerStats() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const exportRef = useRef<HTMLDivElement>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [metric, setMetric] = useState<MetricKey>("overall_score");
  const [exporting, setExporting] = useState(false);
  const reportRef = useRef<HTMLDivElement>(null);
  const [reportFormat, setReportFormat] = useState<"pdf" | "html" | null>(null);

  const { data, isLoading, isError } = useQuery({
    queryKey: ["ai-analytics-me-summary"],
    queryFn: () => aiMatchAnalyticsService.mySummary().then((r) => r.data),
    staleTime: 60_000,
  });

  const matches = data?.matches ?? [];
  const selected = matches.find((m) => m.id === selectedId) ?? matches[0];
  const selIdx = selected ? matches.indexOf(selected) : -1;
  const isLatest = selIdx === 0;
  const prev = selIdx >= 0 ? matches[selIdx + 1] : undefined;
  const objectives = useMemo(
    () => (selected ? buildObjectives(selected, matches.slice(selIdx + 1), prev) : []),
    [selected, matches, selIdx, prev]
  );
  const improvedCount = objectives.filter((o) => o.improved).length;
  const comparable = objectives.filter((o) => o.improved !== null).length;

  const filtered = matches.filter((m) => {
    const q = search.trim().toLowerCase().replace(/^#/, "");
    if (!q) return true;
    return String(m.id).includes(q) || (m.title || "").toLowerCase().includes(q) || (m.court_name || "").toLowerCase().includes(q) || (m.venue || "").toLowerCase().includes(q);
  });

  const chartData = [...matches].reverse().map((m, i) => ({
    match: `M${i + 1}`, title: m.title, date: fmtDate(m.date), value: m.metrics[metric],
  }));
  const metricCfg = METRICS.find((x) => x.id === metric)!;
  const series = chartData.filter((d) => d.value != null);
  const trend = series.length >= 2 ? (series[series.length - 1].value as number) - (series[0].value as number) : null;

  // rapport-complet : l'export reprend TOUTE l'analyse IA du match (comme /analytics/<vidéo>?player=<ma place>)
  const handleExport = (format: "pdf" | "html") => {
    if (!selected || exporting) return;
    setExporting(true);
    setReportFormat(format);
  };

  const onReportReady = useCallback(
    async (ok: boolean) => {
      const format = reportFormat;
      if (!format || !selected) return;
      try {
        if (!ok || !reportRef.current) throw new Error("report");
        await (format === "pdf" ? exportElementToPdf : exportElementToHtml)(reportRef.current, {
          fileName: `spovio-analyse-match-${selected.id}-J${selected.slot}`,
          title: "Analyse IA du match",
          subtitle: `Match #${selected.id} · ${selected.title || ""} · ${fmtDate(selected.date)} · Joueur J${selected.slot}`,
        });
      } catch {
        toast.error("L'export a échoué. Réessayez.");
      } finally {
        setReportFormat(null);
        setExporting(false);
      }
    },
    [reportFormat, selected]
  );

  return (
    <div className="container mx-auto px-4 lg:px-8 pt-4 max-w-6xl space-y-6">
        {reportFormat && selected && (
          <div aria-hidden style={{ position: "fixed", left: -12000, top: 0, width: 1100, pointerEvents: "none" }}>
            <div ref={reportRef} className="bg-background text-foreground p-6">
              <MatchAnalyticsReport videoId={selected.id} slot={selected.slot} onReady={onReportReady} />
            </div>
          </div>
        )}
        {isLoading ? (
          <div className="flex justify-center py-24"><Loader2 className="h-8 w-8 animate-spin text-muted-foreground" /></div>
        ) : isError ? (
          <div className="rounded-2xl border border-border bg-card p-8 text-center text-sm text-muted-foreground">
            {t("components.playerStats.loadError", "Impossible de charger vos statistiques. Réessayez plus tard.")}
          </div>
        ) : !selected ? (
          <div className="rounded-3xl border border-border bg-card p-8 sm:p-12 text-center space-y-4">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center">
              <BarChart3 className="h-7 w-7 text-primary" />
            </div>
            <h1 className="text-lg font-bold">{t("components.playerStats.emptyTitle", "Pas encore de statistiques")}</h1>
            <p className="text-sm text-muted-foreground max-w-md mx-auto">
              {t(
                "components.playerStats.emptyText",
                "Vos statistiques apparaissent ici dès qu'un de vos matchs est analysé par l'IA et que vous vous êtes identifié dans « Configuration Joueurs & Profil »."
              )}
            </p>
            {(data?.pending_setup ?? 0) > 0 && (
              <Button onClick={() => navigate("/dashboard")} className="rounded-xl gap-2">
                <UserCheck className="h-4 w-4" />
                {t("components.playerStats.pendingSetup", "{{count}} match(s) prêt(s) : identifiez-vous", { count: data?.pending_setup })}
              </Button>
            )}
          </div>
        ) : (
          <>
            {/* Barre : recherche de match + export */}
            <div className="relative z-30">
              <div className="bg-card border border-border rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center gap-3">
                <div className="relative flex-1">
                  <input
                    type="text"
                    value={search}
                    onFocus={() => setOpen(true)}
                    onChange={(e) => { setSearch(e.target.value); setOpen(true); }}
                    placeholder={t("components.playerStats.searchPlaceholder", "Rechercher un match (ex : #600, Court 1)…")}
                    className="w-full h-11 pl-10 pr-20 rounded-xl bg-muted/40 border border-border/70 text-foreground placeholder:text-muted-foreground text-xs sm:text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                  />
                  <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
                  <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
                    {search && (
                      <button onClick={() => setSearch("")} className="p-1 text-muted-foreground hover:text-foreground rounded-full hover:bg-muted/70" aria-label="Effacer">
                        <X size={14} />
                      </button>
                    )}
                    <button type="button" onClick={() => setOpen(!open)} className="p-1.5 text-muted-foreground hover:text-foreground rounded-lg hover:bg-muted/70" aria-label="Liste des matchs">
                      <ChevronDown size={16} className={`transition-transform ${open ? "rotate-180 text-primary" : ""}`} />
                    </button>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 min-w-0">
                  <span className="text-[11px] font-mono text-muted-foreground hidden sm:inline">
                    {t("components.playerStats.selectedMatch", "Match sélectionné :")}
                  </span>
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary/10 border border-primary/25 text-primary text-xs font-mono font-bold min-w-0">
                    <Video size={13} className="shrink-0" />
                    <span className="truncate max-w-[220px]">#{selected.id} • {selected.title}</span>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="sm" disabled={exporting} className="h-8 px-3 rounded-xl gap-1.5 text-xs font-semibold shrink-0">
                        {exporting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Download className="h-3.5 w-3.5" />}
                        {exporting ? t("components.playerStats.exporting", "Export…") : t("components.playerStats.export", "Exporter")}
                        <ChevronDown className="h-3 w-3 opacity-80" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-52">
                      <DropdownMenuItem onClick={() => handleExport("pdf")}>
                        <FileText className="h-4 w-4 mr-2" /> {t("components.playerStats.exportPdf", "PDF (à imprimer)")}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleExport("html")}>
                        <FileCode2 className="h-4 w-4 mr-2" /> {t("components.playerStats.exportHtml", "HTML (page web)")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
              <AnimatePresence>
                {open && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.12 }}
                    className="absolute top-full left-0 right-0 mt-1.5 bg-card/95 backdrop-blur-md border border-border rounded-xl shadow-lg max-h-60 overflow-y-auto p-1"
                  >
                    {filtered.map((m, i) => (
                      <button
                        key={m.id}
                        onClick={() => { setSelectedId(m.id); setOpen(false); setSearch(""); }}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs ${m.id === selected.id ? "bg-primary/10 text-primary font-semibold" : "hover:bg-muted text-foreground"}`}
                      >
                        <span className="flex items-center gap-2 truncate">
                          <span className="font-mono text-muted-foreground font-semibold">#{m.id}</span>
                          <span className="font-medium truncate">{m.title}</span>
                          <span className="text-[11px] text-muted-foreground font-mono truncate">• {m.court_name || ""} ({fmtDate(m.date)})</span>
                          {matches.indexOf(m) === 0 && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/15 text-emerald-500 shrink-0">
                              {t("components.playerStats.latest", "Dernier")}
                            </span>
                          )}
                        </span>
                        {m.id === selected.id && <Check size={14} className="text-primary shrink-0 ml-2" />}
                      </button>
                    ))}
                    {filtered.length === 0 && (
                      <div className="py-3 text-center text-xs text-muted-foreground font-mono">{t("components.playerStats.noMatch", "Aucun match trouvé")}</div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <div ref={exportRef} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                {/* Match choisi */}
                <div className="md:col-span-6 rounded-2xl overflow-hidden bg-card border border-border/80 shadow-sm flex flex-col group">
                  <div className="px-4 py-2.5 bg-muted/30 border-b border-border/60 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-primary" />
                      <span className="text-xs uppercase font-mono font-bold tracking-wider">
                        {isLatest ? t("components.playerStats.latestRecorded", "Dernier match enregistré") : t("components.playerStats.selectedBadge", "Match sélectionné")}
                      </span>
                    </div>
                    <span className="text-[10px] font-mono font-extrabold px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-500 border border-emerald-500/25">
                      Match #{selected.id}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/analytics/${selected.id}?player=${selected.slot}` /* joueur-choisi */)}
                    className="relative aspect-video w-full overflow-hidden bg-muted text-left"
                    aria-label={t("components.playerStats.openAnalysis", "Voir l'analyse IA du match")}
                  >
                    <img
                      src={getVideoThumbnailUrl(selected, heroCourtImg)}
                      alt={selected.title || ""}
                      crossOrigin="anonymous"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => { e.currentTarget.src = heroCourtImg; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      {isLatest && (
                        <Badge className="bg-primary text-primary-foreground text-[10px] font-mono font-extrabold uppercase tracking-wide">
                          {t("components.playerStats.latestBadge", "Dernier match")}
                        </Badge>
                      )}
                      <Badge className="bg-emerald-600/90 text-white text-[11px] font-semibold flex items-center gap-1 border border-emerald-400/30">
                        <Sparkles size={12} /> {t("components.videoCard.badges.aiAnalytics", "IA Prête")}
                      </Badge>
                    </div>
                    {selected.duration ? (
                      <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-black/70 text-white text-xs font-mono">
                        <Clock size={12} /> {fmtDuration(selected.duration)}
                      </div>
                    ) : null}
                    <div className="absolute bottom-3 right-3 px-2.5 py-1 rounded-md bg-black/70 text-white text-xs font-mono font-bold">
                      J{selected.slot} · {t("components.matchPlayers.team", "Équipe")} {selected.team}
                    </div>
                  </button>
                  <div className="p-4 flex flex-col gap-3 flex-1">
                    <div>
                      <h3 className="font-bold text-base sm:text-lg truncate">{selected.title}</h3>
                      <div className="flex items-center justify-between text-xs text-muted-foreground font-mono mt-1">
                        <span>{fmtDate(selected.date)}</span>
                        {(selected.court_name || selected.venue) && (
                          <span className="flex items-center gap-1 truncate">
                            <MapPin size={12} /> {[selected.court_name, selected.venue].filter(Boolean).join(" · ")}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-2">
                      {[
                        { l: "Score", v: fmt(selected.metrics.overall_score, 0), u: "/100" },
                        { l: "Vitesse max", v: fmt(selected.metrics.max_speed_kmh), u: "km/h" },
                        { l: "Frappes", v: fmt(selected.metrics.shots, 0), u: "" },
                        { l: "Au filet", v: fmt(selected.metrics.net_presence_pct, 0), u: "%" },
                      ].map((s) => (
                        <div key={s.l} className="rounded-xl bg-muted/40 border border-border/60 px-2 py-2 text-center">
                          <div className="text-sm sm:text-base font-black tabular-nums">{s.v}<span className="text-[10px] font-medium text-muted-foreground ml-0.5">{s.u}</span></div>
                          <div className="text-[10px] text-muted-foreground font-mono uppercase tracking-wide">{s.l}</div>
                        </div>
                      ))}
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => navigate(`/analytics/${selected.id}?player=${selected.slot}` /* joueur-choisi */)}
                      data-pdf-ignore="true"
                      className="mt-auto w-full gap-2 rounded-xl border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-semibold"
                    >
                      <BarChart3 className="h-4 w-4" /> {t("components.playerStats.openAnalysis", "Voir l'analyse IA du match")}
                    </Button>
                  </div>
                </div>

                {/* Objectifs */}
                <div className="md:col-span-6 rounded-2xl bg-card border border-border/80 shadow-sm p-5 flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Target size={16} className="text-primary" />
                      <span className="text-xs uppercase font-mono font-bold tracking-wider">
                        {t("components.playerStats.objectivesTitle", "Objectifs prochain match")}
                      </span>
                    </div>
                    <span className="text-[11px] font-mono font-semibold text-primary">
                      {t("components.playerStats.objectivesSub", "Basés sur vos chiffres")}
                    </span>
                  </div>
                  <div className="space-y-3 flex-1">
                    {objectives.map((o) => {
                      const pct = o.target > 0 ? Math.min(100, Math.round((o.current / o.target) * 100)) : 0;
                      return (
                        <div key={o.title} className="rounded-xl border border-border/70 bg-muted/20 p-3.5 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold leading-snug">{o.title}</span>
                            <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border shrink-0 ${o.tagClass}`}>{o.tag}</span>
                          </div>
                          <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                            <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                          </div>
                          <div className="text-[10px] text-muted-foreground font-mono flex justify-between">
                            <span className="flex items-center gap-1">
                              Actuel : {fmt(o.current)} {o.unit}
                              {o.improved === true && <TrendingUp size={11} className="text-emerald-500" />}
                              {o.improved === false && <TrendingDown size={11} className="text-amber-500" />}
                            </span>
                            <span>{o.maintain ? "Garder" : "Cible"} : {fmt(o.target)} {o.unit}</span>
                          </div>
                        </div>
                      );
                    })}
                    {objectives.length === 0 && (
                      <p className="text-sm text-muted-foreground">{t("components.playerStats.noObjectives", "Pas assez de données sur ce match pour proposer des objectifs.")}</p>
                    )}
                  </div>
                  <div className="text-[11px] font-mono text-muted-foreground flex items-center gap-1.5">
                    <CheckCircle2 size={13} className="text-emerald-500 shrink-0" />
                    {comparable > 0
                      ? `${improvedCount}/${comparable} en progression par rapport au match précédent`
                      : "Premier match analysé : les objectifs partent de ce match"}
                  </div>
                </div>
              </div>

              {/* Progression */}
              <div className="bg-card border border-border rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <h3 className="font-bold tracking-wide text-sm sm:text-base uppercase">
                    {matches.length > 1
                      ? t("components.playerStats.progressionTitle", "Progression sur vos {{count}} derniers matchs", { count: matches.length })
                      : t("components.playerStats.progressionFirst", "Progression match après match")}
                  </h3>
                  <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 [scrollbar-width:none]">
                    {METRICS.map((m) => (
                      <button
                        key={m.id}
                        onClick={() => setMetric(m.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-mono font-semibold whitespace-nowrap ${metric === m.id ? "bg-primary text-primary-foreground" : "bg-muted/40 text-muted-foreground hover:text-foreground hover:bg-muted/70"}`}
                      >
                        {m.label}
                      </button>
                    ))}
                  </div>
                </div>
                {series.length >= 2 ? (
                  <>
                    <div className="w-full h-60 sm:h-64">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={chartData} margin={{ top: 10, right: 12, left: -16, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.15} vertical={false} />
                          <XAxis dataKey="match" tick={{ fontSize: 12 }} tickLine={false} />
                          <YAxis tick={{ fontSize: 12 }} tickLine={false} axisLine={false} domain={["auto", "auto"]} />
                          <Tooltip
                            formatter={(v: any) => [`${fmt(v)} ${metricCfg.unit}`, metricCfg.label]}
                            labelFormatter={(_l, p: any) => (p?.[0]?.payload ? `${p[0].payload.title || ""} · ${p[0].payload.date}` : "")}
                          />
                          <Line isAnimationActive={false} type="monotone" dataKey="value" connectNulls stroke="#0EA5E9" strokeWidth={2} dot={{ fill: "#0EA5E9", r: 4 }} activeDot={{ r: 6 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    {trend !== null && (
                      <div className={`p-4 rounded-xl border flex items-center gap-2 ${trend >= 0 ? "bg-emerald-500/10 border-emerald-500/20" : "bg-amber-500/10 border-amber-500/20"}`}>
                        {trend >= 0 ? <TrendingUp className="w-5 h-5 text-emerald-500 shrink-0" /> : <TrendingDown className="w-5 h-5 text-amber-500 shrink-0" />}
                        <p className={`text-sm font-bold ${trend >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"}`}>
                          Tendance : {trend >= 0 ? "+" : ""}{fmt(trend)} {metricCfg.unit} ({metricCfg.label.toLowerCase()}) sur {series.length} matchs
                        </p>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="py-10 text-center text-sm text-muted-foreground">
                    {t("components.playerStats.needTwo", "La courbe apparaît à partir de 2 matchs analysés où vous êtes identifié.")}
                  </div>
                )}
              </div>
            </div>
          </>
        )}
    </div>
  );
}

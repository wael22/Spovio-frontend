import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Play,
  MoreVertical,
  Share2,
  Download,
  Trash2,
  Clock,
  MapPin,
  Lock,
  Video,
  Sparkles,
  Users,
  BarChart3
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";

interface VideoCardModernProps {
  id: string;
  title: string;
  thumbnail: string;
  poster?: string;
  duration: string;
  date: string;
  shared?: boolean;
  court?: string;
  isExpired?: boolean;
  processingStatus?: string;
  anglesCount?: number;
  companionVideos?: any[];
  onPlay?: () => void;
  onShare?: () => void;
  onDelete?: () => void;
  onCreateClip?: (video?: any) => void;
  onEdit?: () => void;
  onDownload?: (video?: any) => void;
  aiStatus?: string;
  onTriggerAI?: (id: string) => void;
  onSetupPlayers?: () => void;
  onOpenAnalytics?: () => void;
  aiReady?: boolean;
  aiConfigured?: boolean;
}

export function VideoCardModern({
  id,
  title,
  thumbnail,
  poster,
  duration,
  date,
  shared = false,
  court,
  isExpired = false,
  processingStatus,
  anglesCount,
  companionVideos = [],
  onPlay,
  onShare,
  onDelete,
  onCreateClip,
  onEdit,
  onDownload,
  aiStatus,
  onTriggerAI,
  onSetupPlayers,
  onOpenAnalytics,
  aiReady = false,
  aiConfigured = false,
}: VideoCardModernProps) {
  const { t, i18n } = useTranslation();
  const [isHovered, setIsHovered] = useState(false);
  // image affichée : vignette Bunny -> image du match (pendant le traitement) -> fond « Vidéo en traitement »
  const [imgStage, setImgStage] = useState(0);
  useEffect(() => { setImgStage(0); }, [thumbnail, processingStatus]);

  const formatDate = (dateString: string) => {
    const dateStr = dateString.endsWith('Z') ? dateString : dateString + 'Z';
    return new Date(dateStr).toLocaleDateString(i18n.language, {
      day: "numeric",
      month: "short",
    });
  };

  const isFailed = processingStatus === 'failed';
  const isProcessing = processingStatus === 'processing' || processingStatus === 'uploading';

  return (
    <motion.div
      whileHover={{ y: isExpired ? 0 : -8 }}
      transition={{ duration: 0.3 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "group relative rounded-2xl overflow-hidden glass border transition-all duration-300",
        isExpired
          ? "border-neutral-800 bg-neutral-950/40 opacity-75 grayscale-[20%]"
          : "border-border/50 hover:border-primary/50 card-glow"
      )}
    >
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden">
        {imgStage < 2 ? (
          <img
            src={imgStage === 0 ? thumbnail : poster}
            alt={title}
            onError={() => setImgStage((s) => (s === 0 && poster ? 1 : 2))}
            className={cn(
              "w-full h-full object-cover transition-transform duration-500",
              isExpired ? "brightness-75 contrast-90" : "group-hover:scale-110"
            )}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-neutral-900 text-white/60">
            <Video className="h-8 w-8" />
            <span className="text-xs">Vidéo en traitement</span>
          </div>
        )}

        {/* Overlay Gradient */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

        {/* Center Lock Overlay when Expired */}
        {isExpired && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[1px] pointer-events-none">
            <div className="p-3 rounded-full bg-neutral-900/80 border border-neutral-700/60 text-neutral-400 shadow-inner">
              <Lock className="h-5 w-5" />
            </div>
          </div>
        )}

        {/* Play Button */}
        {!isExpired && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0.8 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <Button
              variant="neon"
              size="icon"
              onClick={onPlay}
              className="h-14 w-14 rounded-full animate-pulse-glow"
            >
              <Play className="h-6 w-6 fill-current" />
            </Button>
          </motion.div>
        )}

        {/* Duration Badge */}
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 px-2 py-1 rounded-md bg-black/60 backdrop-blur-sm">
          <Clock className="h-3 w-3 text-white/80" />
          <span className="text-xs font-medium text-white">{duration}</span>
        </div>

        {/* Angles Badge */}
        {anglesCount && anglesCount > 1 && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1.5 px-2 py-1 rounded-md bg-primary/90 text-primary-foreground backdrop-blur-sm shadow-sm font-semibold text-xs">
            <Video className="h-3 w-3" />
            <span>{`${anglesCount} Angles`}</span>
          </div>
        )}

        {/* Badges en haut à gauche, les uns sous les autres (aucun ne cache l'autre) */}
        <div className="absolute top-3 left-3 z-10 flex flex-col items-start gap-1.5 max-w-[calc(100%-4rem)] pointer-events-none">
          {/* AI Completed Badge */}
          {aiStatus === 'completed' && !isExpired && (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-purple-600/80 backdrop-blur-sm text-[11px] font-medium text-white shadow-sm">
              <Sparkles className="h-3 w-3" />
              {t('components.videoCard.badges.aiReady', 'Index Échanges')}
            </div>
          )}

          {/* Statistiques IA prêtes (moteur dataviewV2) */}
          {aiReady && !isExpired && (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-emerald-600 to-teal-600 border border-emerald-400/30 text-[11px] font-semibold text-white shadow-md">
              <Sparkles className="h-3 w-3 animate-pulse" />
              {t('components.videoCard.badges.aiAnalytics', 'IA Prête')}
            </div>
          )}

          {/* Shared Badge */}
          {shared && !isExpired && (
            <Badge className="bg-accent/80 hover:bg-accent text-accent-foreground">
              <Share2 className="h-3 w-3 mr-1" />
              {t('components.videoCard.badges.shared')}
            </Badge>
          )}

          {/* Expired Badge */}
          {isExpired && !isFailed && !isProcessing && (
            <Badge className="bg-neutral-900/90 text-neutral-300 border border-neutral-700/60 shadow-sm font-medium tracking-wide flex items-center px-2.5 py-1 backdrop-blur-md">
              <Lock className="h-3 w-3 mr-1.5 text-neutral-400" />
              <span>{t('components.videoCard.badges.expired')}</span>
            </Badge>
          )}

          {/* Failed Badge */}
          {isFailed && (
            <Badge className="bg-red-600 hover:bg-red-700 text-white border-red-800">
              {t('components.videoCard.badges.failed')}
            </Badge>
          )}

          {/* Processing Badge */}
          {isProcessing && (
            <Badge className="bg-blue-500/90 hover:bg-blue-600 text-white animate-pulse">
              {t('components.videoCard.badges.processing')}
            </Badge>
          )}

          {/* Pending Badge */}
          {processingStatus === 'pending' && (
            <Badge className="bg-yellow-500/90 hover:bg-yellow-600 text-white">
              {t('components.videoCard.badges.pending')}
            </Badge>
          )}
        </div>

        {/* Actions Menu */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-3 right-3 h-8 w-8 bg-black/40 hover:bg-black/60 text-white"
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem onClick={onPlay} disabled={isExpired}>
              <Play className="h-4 w-4 mr-2" />
              {isExpired ? t('components.videoCard.menu.playExpired') : t('components.videoCard.menu.play')}
            </DropdownMenuItem>

            <DropdownMenuItem onClick={onShare} disabled={isExpired}>
              <Share2 className="h-4 w-4 mr-2" />
              {t('components.videoCard.menu.share')}
            </DropdownMenuItem>
            {onSetupPlayers && (
              <DropdownMenuItem onClick={onSetupPlayers} disabled={isExpired}>
                <Users className="h-4 w-4 mr-2" />
                {t('components.videoCard.menu.players', 'Joueurs du match')}
              </DropdownMenuItem>
            )}
            {onOpenAnalytics && (
              <DropdownMenuItem onClick={onOpenAnalytics} disabled={isExpired}>
                <BarChart3 className="h-4 w-4 mr-2" />
                {t('components.videoCard.menu.analytics', 'Analyse du match')}
              </DropdownMenuItem>
            )}
            {onDownload && (companionVideos.length > 1 ? (
              <DropdownMenuSub>
                <DropdownMenuSubTrigger disabled={isExpired}><Download className="h-4 w-4 mr-2" />Télécharger</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {companionVideos.map((v: any, i: number) => {
                    const multi = new Set(companionVideos.map((x: any) => x.part || 1)).size > 1
                    const label = multi ? `P${v.part || 1} · ${v.part_court || ""} · Cam ${v.camera_index || i + 1}` : `Caméra ${v.camera_index || i + 1}`
                    return <DropdownMenuItem key={v.id} onClick={() => onDownload(v)}>{label}</DropdownMenuItem>
                  })}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
            ) : (
              <DropdownMenuItem onClick={() => onDownload()} disabled={isExpired}><Download className="h-4 w-4 mr-2" />Télécharger</DropdownMenuItem>
            ))}

            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={onDelete}
              className="text-destructive focus:text-destructive"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              {t('components.videoCard.menu.delete')}
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className={cn("font-semibold text-foreground line-clamp-1 mb-2 transition-colors", !isExpired && "group-hover:text-primary")}>
          {title}
        </h3>

        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{formatDate(date)}</span>
          {court && (
            <div className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              <span>{court}</span>
            </div>
          )}
        </div>

        {/* Bouton comme la démo : se placer d'abord, puis voir l'analyse */}
        {aiReady && !isExpired && (aiConfigured ? (
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => { e.stopPropagation(); onOpenAnalytics?.(); }}
            className="w-full mt-3 gap-2 bg-gradient-to-r from-cyan-500/15 via-blue-500/15 to-indigo-500/15 hover:from-cyan-500/25 hover:via-blue-500/25 hover:to-indigo-500/25 border-cyan-500/40 text-cyan-600 dark:text-cyan-400 font-semibold text-xs rounded-xl"
          >
            <BarChart3 className="h-3.5 w-3.5 text-cyan-500" />
            {t('components.videoCard.viewAnalytics', 'Voir l\'analyse IA du match')}
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => { e.stopPropagation(); onSetupPlayers?.(); }}
            className="w-full mt-3 gap-2 bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-cyan-500/15 hover:from-emerald-500/25 hover:via-teal-500/25 hover:to-cyan-500/25 border-emerald-500/40 text-emerald-600 dark:text-emerald-400 font-semibold text-xs rounded-xl"
          >
            <Sparkles className="h-3.5 w-3.5 text-emerald-500 animate-pulse" />
            {t('components.videoCard.setupPlayers', 'Configuration Joueurs & Profil')}
          </Button>
        ))}
      </div>
    </motion.div>
  );
}

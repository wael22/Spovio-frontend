import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
    Clock,
    Play,
    QrCode,
    MapPin,
    Loader2,
    AlertCircle,
    Camera,
    ArrowLeft,
    CheckCircle,
    Trophy,
    Sparkles
} from "lucide-react";
import { recordingService, videoService } from "@/lib/api";
import { SCORE_MODES, isScoreMode } from "@/lib/scoreModes";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useTranslation } from "react-i18next";
import QRScanner from "./QRScanner";

interface DirectRecordingModalProps {
    isOpen: boolean;
    onClose: () => void;
    onRecordingStarted?: (session: any) => void;
    onVideoClaimed?: (video: any) => void;
    initialQrCode?: string;
}

type ModalStep = "scanning" | "configuring";

// Durations moved inside component

const DirectRecordingModal = ({ isOpen, onClose, onRecordingStarted, onVideoClaimed, initialQrCode }: DirectRecordingModalProps) => {
    const { t, i18n } = useTranslation();
    const { user } = useAuth();
    const [step, setStep] = useState<ModalStep>("scanning");

    const durations = [
        { value: 60, label: "60 minutes", description: t('modals.startRecording.durations.short') },
        { value: 90, label: "90 minutes", description: t('modals.startRecording.durations.standard') },
        { value: 120, label: "120 minutes", description: t('modals.startRecording.durations.long') },
    ];

    // Form State
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [selectedDuration, setSelectedDuration] = useState(90);
    const [qrCode, setQrCode] = useState("");
    const [scannedData, setScannedData] = useState<{ club: any; court: any } | null>(null);
    const [manualCode, setManualCode] = useState("");
    const [teamA, setTeamA] = useState("");
    const [teamB, setTeamB] = useState("");
    const [scoreMode, setScoreMode] = useState("ADV 9+STB");
    const [aiAnalyticsRequested, setAiAnalyticsRequested] = useState(false);
    // Les autres joueurs doivent être prévenus qu'ils seront filmés (RGPD)
    const [playersInformed, setPlayersInformed] = useState(false);

    useEffect(() => {
        if (isOpen && initialQrCode) {
            handleScanSuccess(initialQrCode);
        }
    }, [isOpen, initialQrCode]);

    // UI State
    const [starting, setStarting] = useState(false);
    const [error, setError] = useState("");
    const [validating, setValidating] = useState(false);

    // Reset when closed
    useEffect(() => {
        if (!isOpen) {
            setTimeout(() => {
                setStep("scanning");
                setTitle("");
                setDescription("");
                setQrCode("");
                setScannedData(null);
                setTeamA("");
                setTeamB("");
                setScoreMode("ADV 9+STB");
                setAiAnalyticsRequested(false);
                setPlayersInformed(false);
                setError("");
                setStarting(false);
                setValidating(false);
            }, 300);
        }
    }, [isOpen]);

    const handleScanSuccess = async (code: string) => {
        if (!code || code.trim().length < 3) {
            const msg = t('modals.common.error') || 'Code invalide';
            setError(msg);
            toast.error(msg);
            return;
        }
        const trimmedCode = code.trim();
        console.log('✅ Direct Scan Success:', trimmedCode);
        setQrCode(trimmedCode);
        setValidating(true);
        setError("");

        // 1. If it contains '/s/', it is definitively a Video Share Link
        if (trimmedCode.includes('/s/')) {
            const shareToken = trimmedCode.split('/s/')[1].split(/[?#]/)[0];

            try {
                // Resolve public share link
                const response = await videoService.resolveShareLink(shareToken);
                const videoData = response.data || response;
                const videoId = videoData.video_id || videoData.id;

                if (videoId) {
                    // Claim the shared video to add it to user's library
                    await videoService.claimShare(videoId);
                    const titleStr = videoData.title || (i18n.language?.startsWith('fr') ? 'Vidéo' : 'Video');
                    toast.success(t('modals.directRecording.shareClaimSuccess', { title: titleStr }));

                    if (onVideoClaimed) {
                        onVideoClaimed(videoData);
                    }
                    onClose();
                    return;
                }
            } catch (err: any) {
                console.error('❌ Video Share Claim Error:', err);
                const msg = err.response?.data?.error || err.response?.data?.message || t('modals.common.error');
                setError(msg);
                toast.error(msg);
                setValidating(false);
                return;
            }
        }

        // 2. Otherwise process as Court QR code (handles short codes, /c/ URLs, and court UUIDs)
        try {
            const response = await videoService.scanQrCode(trimmedCode);
            const data = response.data || response;

            if (!data.club || !data.court) {
                toast.error(t('modals.common.error'));
                setError(t('modals.common.error'));
                return;
            }

            console.log('✅ QR Validated:', data);
            setScannedData({ club: data.club, court: data.court });
            setAiAnalyticsRequested(data.court?.has_ai === true);
            setStep("configuring");
            if (isScoreMode(data.court?.scoreboard_last_fmt)) {
                setScoreMode(data.court.scoreboard_last_fmt);
            }
            toast.success(`Terrain détecté: ${data.court.name}`);
        } catch (err: any) {
            console.error('❌ QR Validation Error:', err);
            const msg = err.response?.data?.error || err.response?.data?.message || t('modals.common.error');
            setError(msg);
            toast.error(msg);
        } finally {
            setValidating(false);
        }
    };

    const handleStartRecording = async () => {
        if (!scannedData || !qrCode) return;

        if (!playersInformed) {
            toast.error("Confirmez avoir prévenu les autres joueurs qu'ils seront filmés.");
            return;
        }

        if (aiAnalyticsRequested && user?.credits !== undefined && user.credits < 1) {
            toast.error("Il faut 1 crédit pour l'analyse IA (l'enregistrement seul est gratuit).");
            return;
        }

        const scoreboardActive = !!(scannedData.court?.has_scoreboard && scannedData.court?.scoreboard_active);
        if (scoreboardActive && (!teamA.trim() || !teamB.trim())) {
            const msg = "Renseignez les noms des deux équipes pour afficher le score";
            setError(msg);
            toast.error(msg);
            return;
        }

        setStarting(true);
        try {
            const isAiEligible = scannedData.court?.has_ai === true;
            const effectiveAiRequested = isAiEligible && aiAnalyticsRequested;

            const response = await recordingService.startAdvancedRecording({
                club_id: parseInt(scannedData.club.id),
                court_id: parseInt(scannedData.court.id),
                duration_minutes: selectedDuration,
                qr_code: qrCode,
                title: title || undefined,
                description: description || undefined,
                ai_analytics_requested: effectiveAiRequested,
                players_informed: true,
                match_config: scoreboardActive ? {
                    team_a: teamA.trim(),
                    team_b: teamB.trim(),
                    score_mode: scoreMode,
                } : undefined,
            });

            toast.success(t('modals.common.success'));
            if (onRecordingStarted) {
                onRecordingStarted(response.data.recording_session);
            }
            onClose();
        } catch (err: any) {
            console.error('Failed to start:', err);
            toast.error(err.response?.data?.error || t('modals.common.error'));
        } finally {
            setStarting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-lg bg-card border-border/50 max-h-[95vh] overflow-hidden flex flex-col p-0">
                <DialogHeader className="p-6 pb-2">
                    <DialogTitle className="font-orbitron flex items-center gap-2">
                        {step === "scanning" ? (
                            <>
                                <Camera className="h-5 w-5 text-primary" />
                                {t('modals.directRecording.titleScan')}
                            </>
                        ) : (
                            <>
                                <QrCode className="h-5 w-5 text-primary" />
                                {t('modals.directRecording.titleConfig')}
                            </>
                        )}
                    </DialogTitle>
                    <DialogDescription>
                        {step === "scanning"
                            ? t('modals.directRecording.scanInstruction')
                            : t('modals.directRecording.configInstruction')}
                    </DialogDescription>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto p-6 pt-2 space-y-4">
                    {error && (
                        <Alert variant="destructive">
                            <AlertCircle className="h-4 w-4" />
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    <AnimatePresence mode="wait">
                        {step === "scanning" ? (
                            <motion.div
                                key="scanning"
                                initial={{ opacity: 0, x: -20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: 20 }}
                                className="space-y-4"
                            >
                                <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg text-xs text-center">
                                    📱 {t('modals.directRecording.scanGuide')}
                                </div>

                                <div className="relative aspect-square max-w-sm mx-auto rounded-2xl overflow-hidden border-2 border-primary/30 shadow-lg shadow-primary/10">
                                    {validating ? (
                                        <div className="absolute inset-0 z-10 bg-background/80 flex flex-col items-center justify-center transition-all">
                                            <Loader2 className="h-10 w-10 animate-spin text-primary mb-2" />
                                            <p className="text-sm font-medium">{t('modals.directRecording.validating')}</p>
                                        </div>
                                    ) : (
                                        <QRScanner onScanSuccess={handleScanSuccess} />
                                    )}

                                    {/* Overlay guide focus */}
                                    <div className="absolute inset-0 pointer-events-none border-[40px] border-black/20" />
                                    <div className="absolute inset-[40px] pointer-events-none border-2 border-primary/50 rounded-xl">
                                        <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-primary rounded-tl-lg" />
                                        <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-primary rounded-tr-lg" />
                                        <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-primary rounded-bl-lg" />
                                        <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-primary rounded-br-lg" />
                                    </div>
                                </div>

                                <div className="mt-4 pt-4 border-t border-border/50 text-center space-y-3">
                                    <p className="text-sm font-medium text-muted-foreground">{t('modals.directRecording.manualInstruction') || "Ou entrez le code du terrain ou lien de partage :"}</p>
                                    <div className="flex max-w-[320px] mx-auto gap-2">
                                        <Input
                                            placeholder={t('modals.directRecording.manualPlaceholder') || "Ex: A1B2 ou lien..."}
                                            value={manualCode}
                                            onChange={(e) => {
                                                const val = e.target.value;
                                                setManualCode(val.length <= 6 && !val.includes('/') ? val.toUpperCase() : val);
                                            }}
                                            className="text-center font-semibold tracking-wide"
                                        />
                                        <Button
                                            onClick={() => handleScanSuccess(manualCode)}
                                            disabled={!manualCode.trim() || validating}
                                        >
                                            {t('modals.directRecording.validate') || "Valider"}
                                        </Button>
                                    </div>
                                </div>

                                <div className="text-center">
                                    <Button variant="ghost" size="sm" onClick={onClose} className="text-muted-foreground hover:text-foreground">
                                        {t('modals.common.cancel')}
                                    </Button>
                                </div>
                            </motion.div>
                        ) : (
                            <motion.div
                                key="configuring"
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -20 }}
                                className="space-y-4"
                            >
                                {/* Detected Court Info */}
                                <div className="p-4 rounded-xl border border-primary/20 bg-primary/5 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2 rounded-lg bg-primary/10">
                                            <MapPin className="h-5 w-5 text-primary" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-sm">{scannedData?.court.name}</h3>
                                            <p className="text-xs text-muted-foreground">{scannedData?.club.name}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        {scannedData?.court?.has_ai && (
                                            <Badge variant="outline" className="border-purple-500/40 text-purple-400 text-[10px] gap-1 px-1.5 py-0">
                                                <Sparkles className="w-2.5 h-2.5" />
                                                {t('modals.startRecording.rallyIndexBadge', 'Index Échanges')}
                                            </Badge>
                                        )}
                                        {scannedData?.court.is_recording ? (
                                            <Badge variant="secondary" className="bg-red-50 text-red-700 border-red-200">
                                                <AlertCircle className="h-3 w-3 mr-1" />
                                                {t('modals.startRecording.courtStatus.occupied')}
                                            </Badge>
                                        ) : (
                                            <Badge variant="secondary" className="bg-green-50 text-green-700 border-green-200">
                                                <CheckCircle className="h-3 w-3 mr-1" />
                                                {t('modals.directRecording.connected')}
                                            </Badge>
                                        )}
                                    </div>
                                </div>

                                {/* Scoreboard / Match configuration */}
                                {scannedData?.court?.has_scoreboard && scannedData?.court?.scoreboard_active && (
                                    <div className="space-y-3 p-3 rounded-xl border border-amber-500/30 bg-amber-500/5">
                                        <Label className="flex items-center gap-2">
                                            <Trophy className="h-4 w-4 text-amber-500" />
                                            Configuration du match
                                        </Label>

                                        <div className="grid grid-cols-2 gap-2">
                                            <div className="space-y-1">
                                                <Label htmlFor="direct-team-a" className="text-[10px] uppercase tracking-wider text-muted-foreground">Équipe 1</Label>
                                                <Input
                                                    id="direct-team-a"
                                                    placeholder="Ali / Ben"
                                                    value={teamA}
                                                    onChange={(e) => setTeamA(e.target.value)}
                                                    maxLength={60}
                                                    className="bg-background/50"
                                                />
                                            </div>
                                            <div className="space-y-1">
                                                <Label htmlFor="direct-team-b" className="text-[10px] uppercase tracking-wider text-muted-foreground">Équipe 2</Label>
                                                <Input
                                                    id="direct-team-b"
                                                    placeholder="Sami / Karim"
                                                    value={teamB}
                                                    onChange={(e) => setTeamB(e.target.value)}
                                                    maxLength={60}
                                                    className="bg-background/50"
                                                />
                                            </div>
                                        </div>

                                        <div className="space-y-1">
                                            <Label htmlFor="direct-score-mode" className="text-[10px] uppercase tracking-wider text-muted-foreground">Format de score</Label>
                                            <select
                                                id="direct-score-mode"
                                                value={scoreMode}
                                                onChange={(e) => setScoreMode(e.target.value)}
                                                className="flex h-10 w-full items-center rounded-md border border-input bg-background/50 px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                            >
                                                {SCORE_MODES.map((mode) => (
                                                    <option key={mode.value} value={mode.value}>
                                                        {mode.label}
                                                    </option>
                                                ))}
                                            </select>
                                            <p className="text-[10px] text-muted-foreground">
                                                Le score et les règles sont pilotés par le scoreboard du terrain.
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {/* Title Input */}
                                <div className="space-y-2">
                                    <Label htmlFor="direct-title">{t('modals.startRecording.matchTitle')} (optionnel)</Label>
                                    <Input
                                        id="direct-title"
                                        placeholder={t('modals.startRecording.matchTitlePlaceholder')}
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        className="bg-background/50"
                                    />
                                </div>

                                {/* Toggle Analyse IA */}
                                {scannedData?.court?.has_ai === true && (
                                    <div className="flex items-center justify-between p-3 rounded-xl border border-purple-500/30 bg-purple-500/5">
                                        <div className="space-y-0.5">
                                            <Label htmlFor="direct-ai-toggle" className="text-sm font-medium flex items-center gap-1.5 cursor-pointer text-purple-400">
                                                <Sparkles className="w-4 h-4 text-purple-400" />
                                                {t('modals.directRecording.aiAnalysisTitle', 'Analyse de match par IA')}
                                            </Label>
                                            <p className="text-xs text-muted-foreground">
                                                {t('modals.directRecording.aiAnalysisDescription', 'Retrouvez chaque point et service en un clic sur la vidéo.')}
                                            </p>
                                        </div>
                                        <Switch
                                            id="direct-ai-toggle"
                                            checked={aiAnalyticsRequested}
                                            onCheckedChange={setAiAnalyticsRequested}
                                        />
                                    </div>
                                )}

                                {/* Duration Picker */}
                                <div className="space-y-2">
                                    <Label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                                        <Clock className="h-3 w-3" />
                                        {t('modals.startRecording.durationLabel')}
                                    </Label>
                                    <div className="grid grid-cols-2 gap-2">
                                        {durations.map((d) => (
                                            <button
                                                key={d.value}
                                                onClick={() => setSelectedDuration(d.value)}
                                                className={`p-3 rounded-xl border text-left transition-all ${selectedDuration === d.value
                                                    ? "border-primary bg-primary/10 text-primary"
                                                    : "border-border/50 bg-background/50 hover:border-primary/30"
                                                    }`}
                                            >
                                                <div className="flex items-center gap-2">
                                                    <Clock className="h-3 w-3" />
                                                    <span className="text-sm font-bold">{d.value} min</span>
                                                </div>
                                                <p className="text-[10px] opacity-70 mt-0.5">{d.description}</p>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Joueurs prévenus (obligatoire) */}
                                <div className="flex items-start gap-2 p-3 rounded-xl border border-primary/30 bg-primary/5">
                                    <input
                                        type="checkbox"
                                        id="direct-players-informed"
                                        checked={playersInformed}
                                        onChange={(e) => setPlayersInformed(e.target.checked)}
                                        className="mt-0.5 h-4 w-4 shrink-0 rounded border-gray-300 text-primary focus:ring-primary"
                                    />
                                    <Label htmlFor="direct-players-informed" className="text-xs leading-snug cursor-pointer">
                                        Je confirme avoir prévenu les autres joueurs qu'ils seront filmés. Chacun peut demander le retrait de la vidéo depuis le lecteur. *
                                    </Label>
                                </div>

                                {/* Submit Actions */}
                                <div className="flex gap-2 pt-2">
                                    <Button variant="outline" className="flex-1" onClick={() => setStep("scanning")}>
                                        <ArrowLeft className="h-4 w-4 mr-2" />
                                        {t('modals.directRecording.retry')}
                                    </Button>
                                    <Button variant="neon" className="flex-[2] gap-2" disabled={starting || scannedData?.court.is_recording || !playersInformed} onClick={handleStartRecording}>
                                        {starting ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Play className="h-4 w-4" />
                                        )}
                                        {scannedData?.court.is_recording ? t('modals.startRecording.courtStatus.occupied') : t('modals.directRecording.start')}
                                    </Button>
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default DirectRecordingModal;
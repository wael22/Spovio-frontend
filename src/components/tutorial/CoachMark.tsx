import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
    ArrowRight, BarChart3, Building2, Coins, Info, MessageSquare, Rocket, Scissors, Sparkles, TrendingUp,
    UserRound, Video, X, type LucideIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

// tutoriel-v5 : même style que les cartes de l'analyse IA (bandeau en dégradé, icône + titre en majuscules,
// pastille à droite, info « i ») ; chaque étape a sa petite icône qui apparaît. Même fonctionnement qu'avant.

interface CoachMarkProps {
    title?: string;
    message: string;
    secondaryMessage?: string;
    currentStep: number;
    totalSteps: number;
    position?: 'top' | 'bottom' | 'center';
    onNext: () => void;
    onSkip: () => void;
    isFinal?: boolean;
}

// une icône, un intitulé et un dégradé par étape (dans l'ordre de src/config/tutorialSteps.ts)
const STEP_STYLE: { icon: LucideIcon; label: [string, string]; grad: string }[] = [
    { icon: Sparkles, label: ['tutorial.badges.welcome', 'Bienvenue'], grad: 'from-sky-500 to-indigo-500' },
    { icon: BarChart3, label: ['tutorial.badges.ai', 'Analyse IA'], grad: 'from-indigo-500 to-violet-500' },
    { icon: TrendingUp, label: ['nav.stats', 'Statistiques'], grad: 'from-sky-500 to-cyan-400' },
    { icon: Building2, label: ['nav.clubs', 'Clubs'], grad: 'from-emerald-500 to-teal-400' },
    { icon: Scissors, label: ['tutorial.badges.clips', 'Highlights'], grad: 'from-fuchsia-500 to-violet-500' },
    { icon: MessageSquare, label: ['nav.support', 'Support'], grad: 'from-cyan-500 to-sky-500' },
    { icon: Coins, label: ['nav.credits', 'Crédits'], grad: 'from-amber-500 to-orange-400' },
    { icon: Video, label: ['tutorial.badges.record', 'Enregistrer'], grad: 'from-sky-500 to-indigo-500' },
    { icon: UserRound, label: ['tutorial.badges.profile', 'Profil'], grad: 'from-teal-500 to-emerald-400' },
    { icon: Rocket, label: ['tutorial.badges.go', "C'est parti"], grad: 'from-sky-500 to-cyan-400' },
];

export const CoachMark = ({
    title,
    message,
    secondaryMessage,
    currentStep,
    totalSteps,
    position = 'center',
    onNext,
    onSkip,
    isFinal = false,
}: CoachMarkProps) => {
    const { t } = useTranslation();
    const reduce = useReducedMotion();
    const style = isFinal ? STEP_STYLE[STEP_STYLE.length - 1] : STEP_STYLE[currentStep % STEP_STYLE.length];
    const Icon = style.icon;

    // Mobile : toujours centré ; ordinateur : en haut, en bas ou au centre
    const getPositionStyles = () => {
        const mobileCenter = 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2';
        switch (position) {
            case 'top':
                return `${mobileCenter} sm:top-20 sm:translate-y-0`;
            case 'bottom':
                return `${mobileCenter} sm:top-auto sm:bottom-20 sm:translate-y-0`;
            case 'center':
            default:
                return 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2';
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 240, damping: 24 }}
            className={`fixed ${getPositionStyles()} z-[60] w-[calc(100%-2rem)] sm:max-w-md max-h-[88vh] overflow-y-auto overflow-x-hidden !left-1/2 !-translate-x-1/2`}
        >
            <div className="overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl">
                {/* bandeau comme les cartes de l'analyse */}
                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={`band-${currentStep}-${isFinal}`}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className={`flex items-center justify-between gap-2 bg-gradient-to-r ${style.grad} px-4 py-2.5 text-white`}
                    >
                        <span className="flex items-center gap-2 text-xs font-black uppercase tracking-wider">
                            <Icon className="h-4 w-4" />
                            {t(style.label[0], style.label[1])}
                        </span>
                        <span className="flex items-center gap-2">
                            {!isFinal && (
                                <span className="rounded-full border border-white/40 bg-white/15 px-2.5 py-0.5 font-mono text-[11px] font-bold">
                                    {currentStep + 1}/{totalSteps}
                                </span>
                            )}
                            <button
                                onClick={onSkip}
                                className="rounded-full p-1 text-white/85 transition-colors hover:bg-white/20 hover:text-white"
                                aria-label="Fermer le tutoriel"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </span>
                    </motion.div>
                </AnimatePresence>

                <div className="space-y-4 p-4 sm:p-5">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.22 }}
                            className="flex gap-4"
                        >
                            {/* petite icône de l'étape qui apparaît */}
                            <div className="relative h-14 w-14 shrink-0 self-start">
                                {!reduce && (
                                    <motion.span
                                        className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${style.grad}`}
                                        initial={{ opacity: 0.5, scale: 1 }}
                                        animate={{ opacity: 0, scale: 1.6 }}
                                        transition={{ duration: 1.4, repeat: Infinity, repeatDelay: 0.6, delay: 0.5 }}
                                    />
                                )}
                                <motion.div
                                    className={`relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${style.grad} text-white shadow-lg`}
                                    initial={reduce ? false : { scale: 0, rotate: -25 }}
                                    animate={{ scale: 1, rotate: 0 }}
                                    transition={{ type: 'spring', stiffness: 380, damping: 16, delay: 0.1 }}
                                >
                                    <Icon className="h-7 w-7" />
                                </motion.div>
                            </div>

                            <div className="min-w-0 flex-1 space-y-1.5">
                                {title && <h3 className="font-sport text-base sm:text-lg font-semibold leading-tight text-foreground">{t(title)}</h3>}
                                <p className="text-sm leading-relaxed text-muted-foreground">{t(message)}</p>
                            </div>
                        </motion.div>
                    </AnimatePresence>

                    {/* ligne d'info comme les « i » de l'analyse */}
                    {secondaryMessage && (
                        <motion.div
                            key={`info-${currentStep}`}
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.3 }}
                            className="flex gap-2.5 rounded-xl border border-border bg-muted/40 px-3 py-2.5"
                        >
                            <Info className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                            <p className="text-xs sm:text-sm leading-snug text-foreground/85">{t(secondaryMessage)}</p>
                        </motion.div>
                    )}

                    {/* progression comme les barres de l'analyse */}
                    {!isFinal && (
                        <div className="space-y-1">
                            <div className="flex justify-between text-[11px] text-muted-foreground">
                                <span>{t('tutorial.progress', 'Progression')}</span>
                                <span className="font-semibold text-foreground">{Math.round(((currentStep + 1) / totalSteps) * 100)}%</span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                                <motion.div
                                    className={`h-full rounded-full bg-gradient-to-r ${style.grad}`}
                                    initial={false}
                                    animate={{ width: `${((currentStep + 1) / totalSteps) * 100}%` }}
                                    transition={{ duration: 0.45 }}
                                />
                            </div>
                        </div>
                    )}

                    <div className="flex items-center gap-3">
                        {!isFinal && (
                            <button onClick={onSkip} className="px-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                                {t('tutorial.buttons.skip')}
                            </button>
                        )}
                        <Button
                            onClick={onNext}
                            className="group ml-auto h-10 min-w-[130px] rounded-full border-0 bg-gradient-to-r from-primary to-cyan-400 px-5 text-sm font-semibold text-[#0B1120] shadow-lg shadow-primary/30 hover:opacity-95"
                        >
                            {isFinal ? t('tutorial.buttons.start') : t('tutorial.buttons.next')}
                            {isFinal
                                ? <Rocket className="ml-1.5 h-4 w-4" />
                                : <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />}
                        </Button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

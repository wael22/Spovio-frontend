import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

// tutoriel-v2 : carte en verre avec un mini terrain de padel où la balle rebondit (vue de côté)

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

// Trajectoires de balle (viewBox 240 x 96) : frappe, passage du filet, rebond au sol, vitre…
const RALLIES: { x: number[]; y: number[] }[] = [
    { x: [40, 120, 172, 206, 222, 196, 120, 64, 40], y: [52, 26, 80, 50, 58, 44, 24, 80, 52] },
    { x: [46, 120, 188, 214, 160, 120, 70, 30, 46], y: [56, 30, 80, 46, 36, 26, 80, 50, 56] },
    { x: [36, 96, 120, 166, 200, 120, 58, 22, 36], y: [48, 22, 28, 80, 40, 30, 80, 56, 48] },
];
const FLOOR = 82;

function PadelRally({ step, isFinal }: { step: number; isFinal: boolean }) {
    const reduce = useReducedMotion();
    const rally = RALLIES[step % RALLIES.length];
    const duration = 3.2;
    const times = rally.x.map((_, i) => i / (rally.x.length - 1));
    const ballAnim = reduce ? {} : { cx: rally.x, cy: isFinal ? rally.y.map((v) => v - 6) : rally.y };
    const shadowAnim = reduce ? {} : { cx: rally.x, rx: rally.y.map((v) => 3 + (v / FLOOR) * 4), opacity: rally.y.map((v) => 0.15 + (v / FLOOR) * 0.35) };
    const transition = { duration, times, ease: 'easeInOut' as const, repeat: Infinity, repeatDelay: 0.3 };

    return (
        <svg viewBox="0 0 240 96" className="w-full h-24 sm:h-32" aria-hidden="true">
            <defs>
                <linearGradient id="tuto-floor" x1="0" x2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.55" />
                    <stop offset="50%" stopColor="hsl(180 100% 50%)" stopOpacity="0.55" />
                    <stop offset="100%" stopColor="hsl(var(--accent))" stopOpacity="0.55" />
                </linearGradient>
                <radialGradient id="tuto-ball" cx="35%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#f7fee7" />
                    <stop offset="55%" stopColor="#d9f945" />
                    <stop offset="100%" stopColor="#a3c214" />
                </radialGradient>
                <filter id="tuto-glow" x="-100%" y="-100%" width="300%" height="300%">
                    <feGaussianBlur stdDeviation="2.4" result="b" />
                    <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
            </defs>

            {/* vitres du fond et grillage */}
            <rect x="12" y="28" width="4" height={FLOOR - 28} rx="1.5" fill="hsl(var(--primary))" opacity="0.35" />
            <rect x="224" y="28" width="4" height={FLOOR - 28} rx="1.5" fill="hsl(var(--accent))" opacity="0.35" />
            {[40, 64, 88, 152, 176, 200].map((x) => (
                <line key={x} x1={x} y1="14" x2={x} y2={FLOOR} stroke="hsl(var(--muted-foreground))" strokeOpacity="0.08" />
            ))}
            {/* sol */}
            <rect x="12" y={FLOOR} width="216" height="3" rx="1.5" fill="url(#tuto-floor)" />
            {/* filet */}
            <line x1="120" y1={FLOOR} x2="120" y2="58" stroke="hsl(var(--foreground))" strokeOpacity="0.55" strokeWidth="1.6" />
            <line x1="120" y1="58" x2="120" y2={FLOOR} stroke="hsl(var(--foreground))" strokeOpacity="0.18" strokeWidth="7" strokeDasharray="1.2 2.4" />
            <circle cx="120" cy="57" r="1.8" fill="hsl(var(--foreground))" opacity="0.7" />

            {/* ombre + balle */}
            <motion.ellipse
                cy={FLOOR + 1.5}
                ry="1.6"
                fill="hsl(var(--foreground))"
                initial={{ cx: rally.x[0], rx: 5, opacity: 0.3 }}
                animate={shadowAnim}
                transition={transition}
            />
            <motion.circle
                r="5.2"
                fill="url(#tuto-ball)"
                filter="url(#tuto-glow)"
                initial={{ cx: rally.x[0], cy: rally.y[0] }}
                animate={ballAnim}
                transition={transition}
            />
            {isFinal && !reduce && (
                <motion.circle
                    cx="120" cy="40" r="10" fill="none" stroke="hsl(180 100% 50%)" strokeWidth="1.5"
                    initial={{ r: 4, opacity: 0.9 }}
                    animate={{ r: 40, opacity: 0 }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                />
            )}
        </svg>
    );
}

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
            initial={{ opacity: 0, scale: 0.92, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: -24 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24 }}
            className={`fixed ${getPositionStyles()} z-[60] w-[calc(100%-2rem)] sm:max-w-md max-h-[88vh] overflow-y-auto overflow-x-hidden !left-1/2 !-translate-x-1/2`}
        >
            {/* bordure en dégradé de la marque */}
            <div className="rounded-3xl p-[1.5px] bg-gradient-to-br from-primary via-cyan-400 to-accent">
                <div className="relative rounded-3xl bg-card/95 text-card-foreground backdrop-blur-xl overflow-hidden">
                    {/* halos décoratifs */}
                    <div className="pointer-events-none absolute -top-16 -left-16 h-40 w-40 rounded-full bg-primary/25 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-20 -right-16 h-44 w-44 rounded-full bg-accent/20 blur-3xl" />

                    {/* terrain animé */}
                    <div className="relative px-4 pt-3 sm:px-5 sm:pt-4 bg-gradient-to-br from-primary/10 via-cyan-400/5 to-accent/10 border-b border-border/60">
                        <div className="flex items-center justify-between">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold text-primary">
                                {isFinal ? <Sparkles className="w-3 h-3" /> : <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />}
                                {isFinal ? t('tutorial.buttons.start') : `${currentStep + 1} / ${totalSteps}`}
                            </span>
                            <button
                                onClick={onSkip}
                                className="rounded-full p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors"
                                aria-label="Fermer le tutoriel"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        </div>
                        <PadelRally step={currentStep} isFinal={isFinal} />
                    </div>

                    {/* contenu de l'étape */}
                    <div className="relative p-4 sm:p-6 space-y-4">
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentStep}
                                initial={{ opacity: 0, x: 24 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -24 }}
                                transition={{ duration: 0.25, ease: 'easeOut' }}
                                className="space-y-2 sm:space-y-3"
                            >
                                {title && (
                                    <h3 className="text-lg sm:text-2xl font-bold leading-tight bg-gradient-to-r from-primary via-cyan-400 to-accent bg-clip-text text-transparent">
                                        {t(title)}
                                    </h3>
                                )}
                                <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">{t(message)}</p>
                                {secondaryMessage && (
                                    <div className="rounded-xl border border-accent/30 bg-accent/10 px-3 py-2">
                                        <p className="text-xs sm:text-sm text-foreground/90 leading-snug">{t(secondaryMessage)}</p>
                                    </div>
                                )}
                            </motion.div>
                        </AnimatePresence>

                        {/* progression : une balle par étape */}
                        {!isFinal && (
                            <div className="flex items-center justify-center gap-1.5" aria-label={`Étape ${currentStep + 1} sur ${totalSteps}`}>
                                {Array.from({ length: totalSteps }).map((_, i) => (
                                    <motion.span
                                        key={i}
                                        className={`block rounded-full ${i === currentStep
                                            ? 'h-2.5 w-2.5 bg-[#d9f945] shadow-[0_0_10px_#d9f945]'
                                            : i < currentStep ? 'h-2 w-2 bg-primary' : 'h-2 w-2 bg-muted'}`}
                                        animate={i === currentStep ? { y: [0, -4, 0] } : { y: 0 }}
                                        transition={i === currentStep ? { duration: 0.8, repeat: Infinity, ease: 'easeInOut' } : undefined}
                                    />
                                ))}
                            </div>
                        )}

                        {/* actions */}
                        <div className="flex gap-2 sm:gap-3">
                            {!isFinal && (
                                <Button variant="ghost" onClick={onSkip} className="flex-1 h-10 sm:h-12 text-sm text-muted-foreground hover:text-foreground">
                                    {t('tutorial.buttons.skip')}
                                </Button>
                            )}
                            <Button
                                onClick={onNext}
                                className="group flex-1 h-10 sm:h-12 text-sm sm:text-base font-semibold text-white border-0 bg-gradient-to-r from-primary via-cyan-500 to-accent hover:opacity-95 shadow-lg shadow-primary/30"
                            >
                                {isFinal ? t('tutorial.buttons.start') : t('tutorial.buttons.next')}
                                {isFinal
                                    ? <Sparkles className="ml-1.5 w-4 h-4" />
                                    : <ArrowRight className="ml-1.5 w-4 h-4 transition-transform group-hover:translate-x-0.5" />}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

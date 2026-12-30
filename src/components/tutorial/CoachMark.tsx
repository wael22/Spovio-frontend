import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

// tutoriel-v3 : carte « tableau de score » avec un terrain de padel vu en perspective,
// la balle vole d'un joueur à l'autre en laissant une trajectoire en pointillés (comme sur l'accueil)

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

// terrain vu du dessus (viewBox 300 x 150) : joueurs et échanges, différents à chaque étape
const PLAYERS = [
    { x: 62, y: 48, team: 0 }, { x: 70, y: 104, team: 0 },
    { x: 232, y: 44, team: 1 }, { x: 240, y: 100, team: 1 },
];
const RALLIES = [[0, 2, 1, 3], [1, 2, 0, 3], [0, 3, 1, 2]];

function arc(a: { x: number; y: number }, b: { x: number; y: number }) {
    const mx = (a.x + b.x) / 2, my = Math.min(a.y, b.y) - 38;
    return `M${a.x},${a.y} Q${mx},${my} ${b.x},${b.y}`;
}

function Court({ step, isFinal }: { step: number; isFinal: boolean }) {
    const reduce = useReducedMotion();
    const order = RALLIES[step % RALLIES.length];
    const legs = order.map((p, i) => [PLAYERS[p], PLAYERS[order[(i + 1) % order.length]]] as const);
    const D = 0.9;

    return (
        <div className="relative h-32 sm:h-40 [perspective:700px]">
            <div className="absolute inset-x-3 top-2 bottom-0 [transform:rotateX(38deg)] [transform-origin:50%_100%]">
                <svg viewBox="0 0 300 150" className="h-full w-full overflow-visible" aria-hidden="true">
                    <defs>
                        <linearGradient id="t3-turf" x1="0" x2="1">
                            <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.22" />
                            <stop offset="100%" stopColor="hsl(180 100% 50%)" stopOpacity="0.16" />
                        </linearGradient>
                        <filter id="t3-glow" x="-50%" y="-50%" width="200%" height="200%">
                            <feGaussianBlur stdDeviation="2.2" result="g" />
                            <feMerge><feMergeNode in="g" /><feMergeNode in="SourceGraphic" /></feMerge>
                        </filter>
                    </defs>
                    {/* surface + lignes */}
                    <rect x="10" y="10" width="280" height="130" rx="6" fill="url(#t3-turf)" stroke="hsl(var(--primary))" strokeOpacity="0.7" strokeWidth="1.6" />
                    <line x1="150" y1="6" x2="150" y2="144" stroke="hsl(180 100% 50%)" strokeWidth="2" strokeDasharray="5 4" filter="url(#t3-glow)" />
                    <line x1="60" y1="75" x2="240" y2="75" stroke="hsl(var(--foreground))" strokeOpacity="0.35" strokeWidth="1" />
                    <line x1="60" y1="10" x2="60" y2="140" stroke="hsl(var(--foreground))" strokeOpacity="0.35" strokeWidth="1" />
                    <line x1="240" y1="10" x2="240" y2="140" stroke="hsl(var(--foreground))" strokeOpacity="0.35" strokeWidth="1" />

                    {/* trajectoires en pointillés qui se dessinent */}
                    {legs.map(([a, b], i) => (
                        <motion.path
                            key={`${step}-${i}`}
                            d={arc(a, b)}
                            fill="none"
                            stroke={i % 2 ? '#FF6B6B' : '#D3E438'}
                            strokeWidth="1.8"
                            strokeDasharray="4 4"
                            initial={{ pathLength: 0, opacity: 0 }}
                            animate={reduce ? { pathLength: 1, opacity: 0.5 } : { pathLength: [0, 1, 1], opacity: [0.9, 0.9, 0] }}
                            transition={reduce ? undefined : { duration: D * 2, delay: i * D, repeat: Infinity, repeatDelay: D * (legs.length - 2), times: [0, 0.5, 1] }}
                        />
                    ))}

                    {/* joueurs avec cadre de détection */}
                    {PLAYERS.map((p, i) => (
                        <g key={i}>
                            <circle cx={p.x} cy={p.y} r="6" fill={p.team ? 'hsl(var(--foreground))' : 'hsl(var(--primary))'} />
                            <motion.circle
                                cx={p.x} cy={p.y} r="11" fill="none"
                                stroke={p.team ? 'hsl(var(--foreground))' : 'hsl(var(--primary))'} strokeOpacity="0.5" strokeDasharray="4 5"
                                animate={reduce ? undefined : { rotate: 360 }}
                                transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                                style={{ transformOrigin: `${p.x}px ${p.y}px` }}
                            />
                        </g>
                    ))}

                    {/* la balle suit les trajectoires */}
                    {!reduce && (
                        <motion.circle
                            r="4.6" fill="#D3E438" filter="url(#t3-glow)"
                            style={{ offsetPath: `path("${legs.map(([a, b]) => arc(a, b)).join(' ')}")`, offsetRotate: '0deg' } as React.CSSProperties}
                            initial={{ offsetDistance: '0%' }}
                            animate={{ offsetDistance: '100%' }}
                            transition={{ duration: D * legs.length, repeat: Infinity, ease: 'linear' }}
                        />
                    )}
                    {isFinal && !reduce && (
                        <motion.circle cx="150" cy="75" fill="none" stroke="#D3E438" strokeWidth="2"
                            initial={{ r: 6, opacity: 0.9 }} animate={{ r: 70, opacity: 0 }}
                            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }} />
                    )}
                </svg>
            </div>
        </div>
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
    const stepNo = String(currentStep + 1).padStart(2, '0');

    return (
        <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 240, damping: 24 }}
            className={`fixed ${getPositionStyles()} z-[60] w-[calc(100%-2rem)] sm:max-w-lg max-h-[88vh] overflow-y-auto overflow-x-hidden !left-1/2 !-translate-x-1/2`}
        >
            <div className="relative overflow-hidden rounded-[28px] border border-primary/30 bg-card text-card-foreground shadow-2xl">
                {/* bandeau tableau de score */}
                <div className="relative flex items-end justify-between px-5 pt-4 sm:px-6">
                    <div className="flex items-baseline gap-1.5">
                        {isFinal ? (
                            <span className="inline-flex items-center gap-1.5 font-sport text-sm font-semibold uppercase tracking-widest text-primary">
                                <Sparkles className="h-4 w-4" /> {t('tutorial.buttons.start')}
                            </span>
                        ) : (
                            <>
                                <AnimatePresence mode="popLayout">
                                    <motion.span
                                        key={stepNo}
                                        initial={{ y: 18, opacity: 0 }}
                                        animate={{ y: 0, opacity: 1 }}
                                        exit={{ y: -18, opacity: 0 }}
                                        className="font-sport text-4xl sm:text-5xl font-bold leading-none gradient-text"
                                    >
                                        {stepNo}
                                    </motion.span>
                                </AnimatePresence>
                                <span className="font-sport text-sm text-muted-foreground">/ {String(totalSteps).padStart(2, '0')}</span>
                            </>
                        )}
                    </div>
                    <button
                        onClick={onSkip}
                        className="mb-1 rounded-full border border-border p-1.5 text-muted-foreground transition-colors hover:text-foreground hover:border-primary/50"
                        aria-label="Fermer le tutoriel"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                {/* terrain en perspective */}
                <Court step={currentStep} isFinal={isFinal} />

                {/* contenu */}
                <div className="relative space-y-4 px-5 pb-5 pt-2 sm:px-6 sm:pb-6">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentStep}
                            initial={{ opacity: 0, y: 12 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -12 }}
                            transition={{ duration: 0.22 }}
                            className="space-y-2"
                        >
                            {title && <h3 className="font-sport text-lg sm:text-xl font-semibold leading-tight text-foreground">{t(title)}</h3>}
                            <p className="text-sm sm:text-base leading-relaxed text-muted-foreground">{t(message)}</p>
                            {secondaryMessage && (
                                <p className="border-l-2 border-primary pl-3 text-xs sm:text-sm leading-snug text-foreground/85">{t(secondaryMessage)}</p>
                            )}
                        </motion.div>
                    </AnimatePresence>

                    {/* progression en segments */}
                    {!isFinal && (
                        <div className="flex gap-1" aria-label={`Étape ${currentStep + 1} sur ${totalSteps}`}>
                            {Array.from({ length: totalSteps }).map((_, i) => (
                                <div key={i} className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
                                    <motion.div
                                        className="h-full rounded-full bg-gradient-to-r from-primary to-cyan-400"
                                        initial={false}
                                        animate={{ width: i <= currentStep ? '100%' : '0%' }}
                                        transition={{ duration: 0.4, delay: i === currentStep ? 0.1 : 0 }}
                                    />
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex items-center gap-3">
                        {!isFinal && (
                            <button onClick={onSkip} className="px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                                {t('tutorial.buttons.skip')}
                            </button>
                        )}
                        <Button
                            onClick={onNext}
                            className="group ml-auto h-11 sm:h-12 min-w-[150px] rounded-full border-0 bg-gradient-to-r from-primary to-cyan-400 px-6 text-sm sm:text-base font-semibold text-[#0B1120] shadow-lg shadow-primary/30 hover:opacity-95"
                        >
                            {isFinal ? t('tutorial.buttons.start') : t('tutorial.buttons.next')}
                            {isFinal
                                ? <Sparkles className="ml-1.5 h-4 w-4" />
                                : <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />}
                        </Button>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

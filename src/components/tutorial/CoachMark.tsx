import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

// tutoriel-v6 : mode « bulle sur l'élément » + style « verre » (transparent flouté, suit le mode clair / sombre).
// Si l'étape a un élément visible à l'écran (anchor), la bulle se place juste à côté avec une flèche qui le pointe ;
// sinon elle s'affiche au centre (bienvenue, fin, mobile).

export interface TutorialAnchor {
    top: number;
    left: number;
    width: number;
    height: number;
}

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
    anchor?: TutorialAnchor | null;
}

const BUBBLE_W = 340;
const GAP = 14;

export const CoachMark = ({
    title,
    message,
    secondaryMessage,
    currentStep,
    totalSteps,
    onNext,
    onSkip,
    isFinal = false,
    anchor = null,
}: CoachMarkProps) => {
    const { t } = useTranslation();

    // placement de la bulle
    let placement: { style: React.CSSProperties; arrowX: number; below: boolean } | null = null;
    if (anchor && typeof window !== 'undefined') {
        const vw = window.innerWidth;
        const vh = window.innerHeight;
        const w = Math.min(BUBBLE_W, vw - 24);
        const cx = anchor.left + anchor.width / 2;
        const left = Math.max(12, Math.min(cx - w / 2, vw - w - 12));
        const below = anchor.top + anchor.height + GAP + 230 < vh || anchor.top < 260;
        placement = {
            below,
            arrowX: Math.max(20, Math.min(cx - left, w - 20)),
            style: below
                ? { position: 'fixed', top: anchor.top + anchor.height + GAP, left, width: w }
                : { position: 'fixed', bottom: vh - anchor.top + GAP, left, width: w },
        };
    }

    const body = (
        <div className="relative rounded-2xl border border-white/25 dark:border-white/10 bg-card/60 backdrop-blur-2xl backdrop-saturate-150 text-card-foreground shadow-[0_20px_60px_-15px_rgba(0,0,0,0.5)] ring-1 ring-black/5">
            {/* flèche vers l'élément */}
            {placement && (
                <span
                    aria-hidden="true"
                    className={`absolute h-3.5 w-3.5 rotate-45 bg-card/60 backdrop-blur-2xl border-white/25 dark:border-white/10 ${placement.below ? '-top-[7px] border-l border-t' : '-bottom-[7px] border-b border-r'}`}
                    style={{ left: placement.arrowX - 7 }}
                />
            )}
            <div className="p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px] font-semibold text-primary">
                        {isFinal ? <><Sparkles className="h-3 w-3" /> {t('tutorial.buttons.start')}</> : `${currentStep + 1} / ${totalSteps}`}
                    </span>
                    <button
                        onClick={onSkip}
                        className="rounded-full p-1 text-muted-foreground transition-colors hover:bg-foreground/10 hover:text-foreground"
                        aria-label="Fermer le tutoriel"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>

                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentStep}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.2 }}
                        className="space-y-1.5"
                    >
                        {title && <h3 className="text-base font-bold leading-tight text-foreground">{t(title)}</h3>}
                        <p className="text-sm leading-relaxed text-foreground/80">{t(message)}</p>
                        {secondaryMessage && <p className="text-xs leading-snug text-muted-foreground">{t(secondaryMessage)}</p>}
                    </motion.div>
                </AnimatePresence>

                <div className="mt-4 flex items-center gap-3">
                    {!isFinal && (
                        <div className="flex items-center gap-1" aria-label={`Étape ${currentStep + 1} sur ${totalSteps}`}>
                            {Array.from({ length: totalSteps }).map((_, i) => (
                                <motion.span
                                    key={i}
                                    className={`block h-1.5 rounded-full ${i <= currentStep ? 'bg-primary' : 'bg-foreground/15'}`}
                                    initial={false}
                                    animate={{ width: i === currentStep ? 16 : 6 }}
                                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                />
                            ))}
                        </div>
                    )}
                    {!isFinal && (
                        <button onClick={onSkip} className="ml-auto text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
                            {t('tutorial.buttons.skip')}
                        </button>
                    )}
                    <Button
                        onClick={onNext}
                        size="sm"
                        className={`group h-9 rounded-full px-4 text-sm font-semibold ${isFinal ? 'ml-auto' : ''}`}
                    >
                        {isFinal ? t('tutorial.buttons.start') : t('tutorial.buttons.next')}
                        {isFinal ? <Sparkles className="ml-1.5 h-4 w-4" /> : <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-0.5" />}
                    </Button>
                </div>
            </div>
        </div>
    );

    if (placement) {
        return (
            <motion.div
                key={`anchored-${currentStep}`}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                className="z-[60]"
                style={{ ...placement.style, transformOrigin: placement.below ? 'top center' : 'bottom center' }}
            >
                {body}
            </motion.div>
        );
    }

    // tutoriel-centre : centrage par flex (l'animation de framer-motion écrasait translate-x/y)
    return (
        <div className="pointer-events-none fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -20, scale: 0.97 }}
                transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                className="pointer-events-auto w-full max-w-sm"
            >
                {body}
            </motion.div>
        </div>
    );
};

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';

// tutoriel-v4 : « Coach animé » — une petite balle de padel avec une raquette (personnage Spovio)
// parle dans une bulle et rebondit à chaque étape. Même fonctionnement que les versions d'avant.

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

/** Le coach : balle de padel avec un visage et une raquette (dessin original). */
function Coach({ step, isFinal }: { step: number; isFinal: boolean }) {
    const reduce = useReducedMotion();
    return (
        <div className="relative h-24 w-20 shrink-0 sm:h-28 sm:w-24" aria-hidden="true">
            {/* ombre au sol qui s'écrase quand la balle touche */}
            <motion.div
                key={`shadow-${step}`}
                className="absolute bottom-0 left-1/2 h-2.5 w-14 -translate-x-1/2 rounded-full bg-foreground/15 blur-[2px]"
                initial={reduce ? false : { scaleX: 0.5, opacity: 0.3 }}
                animate={{ scaleX: [0.5, 1.15, 0.85, 1], opacity: [0.3, 0.6, 0.45, 0.5] }}
                transition={{ duration: 0.9, times: [0, 0.45, 0.7, 1] }}
            />
            <motion.div
                key={`coach-${step}`}
                className="absolute inset-x-0 bottom-2"
                initial={reduce ? false : { y: -46, rotate: -12 }}
                animate={{ y: [-46, 0, -14, 0], rotate: [-12, 4, -3, 0] }}
                transition={{ duration: 0.9, times: [0, 0.45, 0.7, 1], ease: 'easeOut' }}
            >
                <motion.svg
                    viewBox="0 0 100 100"
                    className="mx-auto h-20 w-20 sm:h-24 sm:w-24 overflow-visible"
                    animate={reduce ? undefined : { y: [0, -3, 0] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
                >
                    <defs>
                        <radialGradient id="coach-ball" cx="38%" cy="32%" r="70%">
                            <stop offset="0%" stopColor="#F4FF8A" />
                            <stop offset="60%" stopColor="#D3E438" />
                            <stop offset="100%" stopColor="#A8B81E" />
                        </radialGradient>
                    </defs>
                    {/* raquette (dans la main droite, bouge quand elle parle) */}
                    <motion.g
                        style={{ transformOrigin: '78px 62px' }}
                        animate={reduce ? undefined : { rotate: isFinal ? [0, -30, 10, -30, 0] : [0, -14, 0] }}
                        transition={{ duration: isFinal ? 1.2 : 0.8, delay: 0.6, repeat: isFinal ? Infinity : 0, repeatDelay: 1.2 }}
                    >
                        <rect x="76" y="56" width="5" height="18" rx="2.5" fill="hsl(var(--foreground))" opacity="0.8" transform="rotate(25 78 62)" />
                        <ellipse cx="90" cy="40" rx="11" ry="14" fill="hsl(var(--primary))" stroke="hsl(var(--foreground))" strokeOpacity="0.25" strokeWidth="1.5" transform="rotate(25 90 40)" />
                        {[0, 1, 2].map((r) => [0, 1].map((c) => (
                            <circle key={`${r}${c}`} cx={86 + c * 6 + r * 1.5} cy={33 + r * 6 - c * 2} r="1.2" fill="hsl(var(--background))" opacity="0.7" />
                        )))}
                    </motion.g>
                    {/* balle */}
                    <circle cx="46" cy="54" r="34" fill="url(#coach-ball)" />
                    <path d="M16 40 C 34 52, 34 70, 20 84" fill="none" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="3" strokeLinecap="round" />
                    <path d="M76 26 C 60 40, 62 62, 78 76" fill="none" stroke="#FFFFFF" strokeOpacity="0.85" strokeWidth="3" strokeLinecap="round" />
                    {/* bandeau de coach */}
                    <path d="M18 36 Q46 22 74 36" fill="none" stroke="hsl(var(--primary))" strokeWidth="5" strokeLinecap="round" />
                    {/* yeux qui clignent */}
                    <motion.g
                        style={{ transformOrigin: '46px 52px' }}
                        animate={reduce ? undefined : { scaleY: [1, 1, 0.1, 1] }}
                        transition={{ duration: 3.2, repeat: Infinity, times: [0, 0.9, 0.95, 1] }}
                    >
                        <ellipse cx="36" cy="52" rx="4" ry="5" fill="#1B2430" />
                        <ellipse cx="56" cy="52" rx="4" ry="5" fill="#1B2430" />
                        <circle cx="37.5" cy="50.5" r="1.3" fill="#FFFFFF" />
                        <circle cx="57.5" cy="50.5" r="1.3" fill="#FFFFFF" />
                    </motion.g>
                    {/* sourire (plus grand à la fin) */}
                    <path d={isFinal ? 'M34 63 Q46 76 58 63' : 'M37 64 Q46 71 55 64'} fill="none" stroke="#1B2430" strokeWidth="3" strokeLinecap="round" />
                    <circle cx="28" cy="62" r="3.5" fill="#FF8A8A" opacity="0.45" />
                    <circle cx="64" cy="62" r="3.5" fill="#FF8A8A" opacity="0.45" />
                </motion.svg>
            </motion.div>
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

    return (
        <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -30, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 240, damping: 24 }}
            className={`fixed ${getPositionStyles()} z-[60] w-[calc(100%-2rem)] sm:max-w-lg max-h-[88vh] overflow-y-auto overflow-x-hidden !left-1/2 !-translate-x-1/2`}
        >
            <div className="relative rounded-[28px] border border-primary/25 bg-card/95 backdrop-blur-xl p-4 sm:p-5 text-card-foreground shadow-2xl">
                <button
                    onClick={onSkip}
                    className="absolute right-3 top-3 z-10 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                    aria-label="Fermer le tutoriel"
                >
                    <X className="h-4 w-4" />
                </button>

                <div className="flex items-end gap-2 sm:gap-3">
                    <Coach step={currentStep} isFinal={isFinal} />

                    {/* bulle de parole */}
                    <div className="relative mb-3 flex-1 min-w-0">
                        <div className="absolute -left-2 bottom-5 h-4 w-4 rotate-45 rounded-[3px] border-b border-l border-primary/25 bg-primary/10" aria-hidden="true" />
                        <div className="relative rounded-2xl rounded-bl-md border border-primary/25 bg-primary/10 px-4 py-3 pr-8">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentStep}
                                    initial={{ opacity: 0, scale: 0.92, x: -8 }}
                                    animate={{ opacity: 1, scale: 1, x: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ type: 'spring', stiffness: 320, damping: 26, delay: 0.25 }}
                                    className="space-y-1.5"
                                    style={{ transformOrigin: '0% 100%' }}
                                >
                                    {title && (
                                        <h3 className="font-sport text-base sm:text-lg font-semibold leading-tight text-foreground">
                                            {isFinal && <Sparkles className="mr-1.5 inline h-4 w-4 text-primary" />}
                                            {t(title)}
                                        </h3>
                                    )}
                                    <p className="text-sm leading-relaxed text-foreground/85">{t(message)}</p>
                                    {secondaryMessage && (
                                        <p className="text-xs sm:text-sm leading-snug text-muted-foreground">{t(secondaryMessage)}</p>
                                    )}
                                </motion.div>
                            </AnimatePresence>
                        </div>
                    </div>
                </div>

                <div className="mt-3 flex items-center gap-3">
                    {!isFinal ? (
                        <>
                            {/* progression : petites balles */}
                            <div className="flex items-center gap-1.5" aria-label={`Étape ${currentStep + 1} sur ${totalSteps}`}>
                                {Array.from({ length: totalSteps }).map((_, i) => (
                                    <motion.span
                                        key={i}
                                        className={`block rounded-full ${i === currentStep ? 'bg-[#D3E438]' : i < currentStep ? 'bg-primary' : 'bg-muted'}`}
                                        initial={false}
                                        animate={{ width: i === currentStep ? 18 : 7, height: 7 }}
                                        transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                                    />
                                ))}
                            </div>
                            <button onClick={onSkip} className="ml-auto px-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground">
                                {t('tutorial.buttons.skip')}
                            </button>
                        </>
                    ) : (
                        <span className="ml-auto" />
                    )}
                    <Button
                        onClick={onNext}
                        className="group h-10 sm:h-11 min-w-[130px] rounded-full border-0 bg-gradient-to-r from-primary to-cyan-400 px-5 text-sm font-semibold text-[#0B1120] shadow-lg shadow-primary/30 hover:opacity-95"
                    >
                        {isFinal ? t('tutorial.buttons.start') : t('tutorial.buttons.next')}
                        {isFinal
                            ? <Sparkles className="ml-1.5 h-4 w-4" />
                            : <ArrowRight className="ml-1.5 h-4 w-4 transition-transform group-hover:translate-x-1" />}
                    </Button>
                </div>
            </div>
        </motion.div>
    );
};

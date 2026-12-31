import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { CoachMark, TutorialAnchor } from './CoachMark';
import { useTutorialContext } from '@/contexts/TutorialContext';
import { useAuth } from '@/hooks/useAuth';
import { isProfileIncomplete } from '@/components/CompleteProfileGate';

// tutoriel-v7 : visite courte sur « Mes vidéos », SANS changer de page ; chaque étape éclaire le bouton exact
// (data-tour="…") et la bulle s'affiche à côté. Le site n'est pas bloqué : on peut cliquer partout.
// Étape « optional » (ex. carte IA) sautée si l'élément n'existe pas ; sinon, élément caché -> bulle au centre.

const PAD = 6;

function findVisible(selector: string): TutorialAnchor | null {
    for (const el of Array.from(document.querySelectorAll(selector))) {
        const r = (el as HTMLElement).getBoundingClientRect();
        if (r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth) {
            return { top: r.top - PAD, left: r.left - PAD, width: r.width + PAD * 2, height: r.height + PAD * 2 };
        }
    }
    return null;
}

export const TutorialOverlay = () => {
    const location = useLocation();
    const { user } = useAuth();
    const [anchor, setAnchor] = useState<TutorialAnchor | null>(null);
    const [timedOut, setTimedOut] = useState(false);

    const { isActive, currentStep, totalSteps, currentStepData, nextStep, skipTutorial } = useTutorialContext();

    // élément à éclairer (cherché en continu : la page peut encore se charger ou défiler)
    useEffect(() => {
        setAnchor(null);
        setTimedOut(false);
        const selector = currentStepData?.targetElement;
        if (!isActive || !selector) return;
        const first = document.querySelector(selector) as HTMLElement | null;
        first?.scrollIntoView({ block: 'center', behavior: 'smooth' });
        const update = () => {
            const next = findVisible(selector);
            setAnchor((prev) =>
                prev && next && Math.abs(prev.top - next.top) < 1 && Math.abs(prev.left - next.left) < 1 && prev.width === next.width
                    ? prev
                    : next
            );
        };
        update();
        const iv = window.setInterval(update, 250);
        window.addEventListener('resize', update);
        window.addEventListener('scroll', update, true);
        // étape facultative sans élément à l'écran : on passe
        // élément absent (ex. caché sur téléphone) : étape facultative sautée, sinon bulle au centre
        const skip = window.setTimeout(() => {
            if (findVisible(selector)) return;
            if (currentStepData?.optional) nextStep();
            else setTimedOut(true);
        }, 1200);
        return () => {
            window.clearInterval(iv);
            window.clearTimeout(skip);
            window.removeEventListener('resize', update);
            window.removeEventListener('scroll', update, true);
        };
    }, [isActive, currentStepData, location.pathname, nextStep]);

    if (!isActive || !currentStepData || isProfileIncomplete(user)) {
        return null;
    }
    // élément attendu mais pas encore trouvé : on n'affiche rien plutôt qu'une bulle au mauvais endroit
    const waiting = !!currentStepData.targetElement && !anchor && !timedOut;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="pointer-events-none fixed inset-0 z-[70]" data-fix="tutoriel-sombre"
            >
                {anchor ? (
                    <>
                        <motion.div
                            className="fixed rounded-xl ring-[3px] ring-cyan-400 shadow-[0_0_0_9999px_rgba(0,0,0,0.62),0_0_28px_8px_rgba(34,211,238,0.55)]"
                            initial={false}
                            animate={{ top: anchor.top, left: anchor.left, width: anchor.width, height: anchor.height }}
                            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
                        />
                        <motion.div
                            className="fixed rounded-xl ring-2 ring-cyan-300/80"
                            style={{ top: anchor.top, left: anchor.left, width: anchor.width, height: anchor.height }}
                            animate={{ opacity: [0.8, 0], scale: [1, 1.2] }}
                            transition={{ duration: 1.3, repeat: Infinity }}
                        />
                    </>
                ) : !waiting ? (
                    <div className="absolute inset-0 bg-black/45" data-ui="interface-30-12" />
                ) : null}

                {!waiting && (
                    <div className="pointer-events-auto">
                        <CoachMark
                            title={currentStepData.title}
                            message={currentStepData.message}
                            secondaryMessage={currentStepData.secondaryMessage}
                            currentStep={currentStep}
                            totalSteps={totalSteps}
                            position={currentStepData.position}
                            onNext={nextStep}
                            onSkip={skipTutorial}
                            isFinal={currentStepData.isFinal}
                            anchor={anchor}
                        />
                    </div>
                )}
            </motion.div>
        </AnimatePresence>
    );
};

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import { CoachMark, TutorialAnchor } from './CoachMark';
import { useTutorialContext } from '@/contexts/TutorialContext';
import { useAuth } from '@/hooks/useAuth';
import { isProfileIncomplete } from '@/components/CompleteProfileGate';

// tutoriel-v6 : chaque étape pointe le vrai élément (lien du menu, bouton…) avec une bulle ;
// l'élément reste éclairé, le reste de l'écran est assombri. Sans élément visible : bulle au centre.

// Mapping des targetTab vers les routes React Router
const TAB_ROUTES: Record<string, string> = {
    videos: '/dashboard',
    stats: '/stats',
    clubs: '/clubs',
    clips: '/my-clips',
    support: '/support',
    credits: '/credits',
    profile: '/profile',
};

// élément pointé par défaut : le lien de l'onglet dans la barre du site
const TAB_TARGETS: Record<string, string> = {
    videos: 'a[href="/dashboard"]',
    stats: 'a[href="/stats"]',
    clubs: 'a[href="/clubs"]',
    clips: 'a[href="/my-clips"]',
    support: 'a[href="/support"]',
    credits: 'a[href="/credits"]',
    profile: '[data-tour="profile"], a[href="/profile"]',
};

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
    const navigate = useNavigate();
    const location = useLocation();
    const { user } = useAuth();
    const [anchor, setAnchor] = useState<TutorialAnchor | null>(null);

    // Utiliser le context partagé au lieu d'une instance locale
    const {
        isActive,
        currentStep,
        totalSteps,
        currentStepData,
        nextStep,
        skipTutorial,
    } = useTutorialContext();

    // Navigation automatique vers l'onglet/route spécifié
    useEffect(() => {
        if (isActive && currentStepData?.targetTab) {
            const targetRoute = TAB_ROUTES[currentStepData.targetTab];

            if (targetRoute && location.pathname !== targetRoute) {
                // Délai de 300ms pour laisser l'animation se terminer
                const timer = setTimeout(() => {
                    navigate(targetRoute);
                }, 300);

                return () => clearTimeout(timer);
            }
        }
    }, [isActive, currentStepData, navigate, location.pathname]);

    // élément à pointer (recherché en continu : la page peut encore se charger ou défiler)
    useEffect(() => {
        setAnchor(null);
        if (!isActive || !currentStepData || currentStepData.isFinal) return;
        const selector = currentStepData.targetElement
            || (currentStepData.position !== 'center' && currentStepData.targetTab ? TAB_TARGETS[currentStepData.targetTab] : '');
        if (!selector) return;
        const update = () => {
            const next = findVisible(selector);
            setAnchor((prev) =>
                prev && next && Math.abs(prev.top - next.top) < 1 && Math.abs(prev.left - next.left) < 1 && prev.width === next.width
                    ? prev
                    : next
            );
        };
        update();
        const iv = window.setInterval(update, 400);
        window.addEventListener('resize', update);
        window.addEventListener('scroll', update, true);
        return () => {
            window.clearInterval(iv);
            window.removeEventListener('resize', update);
            window.removeEventListener('scroll', update, true);
        };
    }, [isActive, currentStepData, location.pathname]);

    // Ne rien afficher si le tutoriel n'est pas actif
    if (!isActive || !currentStepData || isProfileIncomplete(user)) {
        return null;
    }

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="fixed inset-0 z-50"
                style={{ pointerEvents: 'all' }}
            >
                {anchor ? (
                    <>
                        {/* zone cliquable pour fermer (transparente) */}
                        <div className="absolute inset-0" onClick={skipTutorial} />
                        {/* l'élément reste éclairé, le reste est assombri */}
                        <motion.div
                            className="pointer-events-none fixed rounded-xl ring-2 ring-primary shadow-[0_0_0_9999px_rgba(0,0,0,0.55)]"
                            initial={false}
                            animate={{ top: anchor.top, left: anchor.left, width: anchor.width, height: anchor.height }}
                            transition={{ type: 'spring', stiffness: 260, damping: 30 }}
                        />
                        <motion.div
                            className="pointer-events-none fixed rounded-xl ring-2 ring-primary/60"
                            style={{ top: anchor.top, left: anchor.left, width: anchor.width, height: anchor.height }}
                            animate={{ opacity: [0.8, 0], scale: [1, 1.25] }}
                            transition={{ duration: 1.4, repeat: Infinity }}
                        />
                    </>
                ) : (
                    <div className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" data-ui="interface-30-12" onClick={skipTutorial} />
                )}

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
            </motion.div>
        </AnimatePresence>
    );
};

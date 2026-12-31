// Configuration des étapes du tutoriel MySmash
// tutoriel-v8 (v7 + onglets) : visite sur « Mes vidéos », sans changer de page ; chaque étape éclaire le bouton exact
// (attribut data-tour sur l'élément). Textes : src/locales/*.json -> tutorial.tour.*
export interface TutorialStep {
    id: number;
    title?: string;
    message: string;
    secondaryMessage?: string;
    targetTab?: 'videos' | 'stats' | 'clubs' | 'clips' | 'support' | 'credits' | 'profile';
    targetElement?: string;
    position: 'top' | 'bottom' | 'center';
    isFinal?: boolean;
    /** sautée toute seule si l'élément n'est pas à l'écran (ex. pas encore de match analysé) */
    optional?: boolean;
}

export const tutorialSteps: TutorialStep[] = [
    { id: 0, title: 'tutorial.tour.videos.title', message: 'tutorial.tour.videos.message', targetElement: 'a[href="/dashboard"][title]', position: 'bottom' },
    { id: 1, title: 'tutorial.tour.record.title', message: 'tutorial.tour.record.message', targetElement: '[data-tour="start-recording"]', position: 'bottom' },
    { id: 2, title: 'tutorial.tour.qr.title', message: 'tutorial.tour.qr.message', targetElement: '[data-tour="scan-qr"]', position: 'bottom' },
    { id: 3, title: 'tutorial.tour.ai.title', message: 'tutorial.tour.ai.message', targetElement: '[data-tour="video-ai"]', position: 'bottom', optional: true },
    { id: 4, title: 'tutorial.tour.stats.title', message: 'tutorial.tour.stats.message', targetElement: 'a[href="/stats"]', position: 'bottom' },
    { id: 5, title: 'tutorial.tour.clips.title', message: 'tutorial.tour.clips.message', targetElement: 'a[href="/my-clips"]', position: 'bottom' },
    { id: 6, title: 'tutorial.tour.clubs.title', message: 'tutorial.tour.clubs.message', targetElement: 'a[href="/clubs"]', position: 'bottom' },
    { id: 7, title: 'tutorial.tour.support.title', message: 'tutorial.tour.support.message', targetElement: 'a[href="/support"]', position: 'bottom' },
    { id: 8, title: 'tutorial.tour.credits.title', message: 'tutorial.tour.creditsnav.message', targetElement: 'a[href="/credits"]', position: 'bottom' },
    { id: 9, title: 'tutorial.tour.profile.title', message: 'tutorial.tour.profile.message', targetElement: '[data-tour="profile"]', position: 'bottom' },
    { id: 10, title: 'tutorial.tour.done.title', message: 'tutorial.tour.done.message', position: 'center', isFinal: true },
];

export const TUTORIAL_STORAGE_KEY = 'mysmash_tutorial_status';
export const TUTORIAL_COMPLETED_KEY = 'mysmash_tutorial_completed';

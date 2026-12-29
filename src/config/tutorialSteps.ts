// Configuration des étapes du tutoriel MySmash
export interface TutorialStep {
    id: number;
    title?: string;
    message: string;
    secondaryMessage?: string;
    targetTab?: 'videos' | 'stats' | 'clubs' | 'clips' | 'support' | 'credits' | 'profile';
    targetElement?: string;
    position: 'top' | 'bottom' | 'center';
    isFinal?: boolean;
}

export const tutorialSteps: TutorialStep[] = [
    // Bienvenue - "Mes Vidéos"
    { id: 0, title: 'tutorial.steps.step0.title', message: 'tutorial.steps.step0.message', targetTab: 'videos', position: 'center' },
    // Analyse IA sur la carte vidéo : IA Prête → Configuration Joueurs & Profil → analyse
    { id: 1, title: 'tutorial.steps.step1.title', message: 'tutorial.steps.step1.message', secondaryMessage: 'tutorial.steps.step1.secondaryMessage', targetTab: 'videos', position: 'center' },
    // Onglet "Statistiques"
    { id: 2, message: 'tutorial.steps.step2.message', secondaryMessage: 'tutorial.steps.step2.secondaryMessage', targetTab: 'stats', position: 'top' },
    // Onglet "Clubs"
    { id: 3, message: 'tutorial.steps.step3.message', targetTab: 'clubs', position: 'top' },
    // Onglet "Highlights"
    { id: 4, message: 'tutorial.steps.step4.message', secondaryMessage: 'tutorial.steps.step4.secondaryMessage', targetTab: 'clips', position: 'top' },
    // Onglet "Support"
    { id: 5, message: 'tutorial.steps.step5.message', targetTab: 'support', position: 'top' },
    // Onglet "Crédits"
    { id: 6, message: 'tutorial.steps.step6.message', targetTab: 'credits', position: 'top' },
    // Retour à "Mes Vidéos" → créer sa première vidéo
    { id: 7, message: 'tutorial.steps.step7.message', secondaryMessage: 'tutorial.steps.step7.secondaryMessage', targetTab: 'videos', targetElement: '#create-video-button', position: 'bottom' },
    // "Mon Profil"
    { id: 8, message: 'tutorial.steps.step8.message', targetTab: 'profile', position: 'top' },
    // Écran final
    { id: 9, title: 'tutorial.steps.step9.title', message: 'tutorial.steps.step9.message', targetTab: 'videos', position: 'center', isFinal: true },
];

export const TUTORIAL_STORAGE_KEY = 'mysmash_tutorial_status';
export const TUTORIAL_COMPLETED_KEY = 'mysmash_tutorial_completed';

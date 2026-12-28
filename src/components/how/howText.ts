import i18n from "@/i18n";

// Textes des pages « Comment ça marche » et « Analyse du jeu ». Ajoutés au chargement de la page,
// pour ne pas toucher à fr.json / en.json pendant la refonte.
const fr = {
  hero: {
    title: ["Comment", "ça marche."],
    subtitle: "Des caméras sur le terrain, votre téléphone pour lancer, et votre match vous attend en vidéo. Rien à installer, rien à porter.",
    signup: "Créer un compte gratuit",
    steps: "Voir les étapes",
    court: "Vue du terrain : la balle passe d'un côté à l'autre pendant que les caméras filment",
    pause: "Arrêter l'animation",
    play: "Relancer l'animation",
  },
  split: ["Filmez", "Revivez"],
  steps: {
    title: ["Du terrain", "à votre écran."],
    soon: "Bientôt",
    items: [
      { title: "Scannez le QR code", desc: "Chaque terrain équipé a son QR code. Scannez-le avec votre téléphone : Spovio reconnaît le terrain." },
      { title: "Lancez l'enregistrement", desc: "Confirmez, posez le téléphone et jouez. Les caméras du terrain filment tout le match." },
      { title: "Sauvegarde automatique", desc: "À la fin du match, la vidéo est envoyée toute seule dans votre compte. Rien à télécharger." },
      { title: "Revoyez et coupez", desc: "Regardez la partie entière, gardez vos meilleurs échanges en clips." },
      { title: "Partagez", desc: "Envoyez la vidéo à vos partenaires ou à votre entraîneur, en un clic." },
      { title: "Analyse du jeu", desc: "Statistiques et déplacements sur le terrain, pour progresser." },
    ],
  },
  stats: {
    title: "En chiffres",
  },
  cta: {
    title: "Votre prochain match, en vidéo.",
    subtitle: "Créez votre compte gratuit, puis scannez le QR code du terrain la prochaine fois que vous jouez.",
    signup: "Créer un compte gratuit",
    club: "Vous gérez un club ?",
  },
};

const en: typeof fr = {
  hero: {
    title: ["How", "it works."],
    subtitle: "Cameras on the court, your phone to start, and your match waits for you on video. Nothing to install, nothing to wear.",
    signup: "Create a free account",
    steps: "See the steps",
    court: "Court view: the ball goes from one side to the other while the cameras record",
    pause: "Stop the animation",
    play: "Play the animation",
  },
  split: ["Record", "Relive"],
  steps: {
    title: ["From the court", "to your screen."],
    soon: "Soon",
    items: [
      { title: "Scan the QR code", desc: "Every equipped court has its QR code. Scan it with your phone: Spovio recognises the court." },
      { title: "Start recording", desc: "Confirm, put your phone down and play. The court cameras film the whole match." },
      { title: "Automatic saving", desc: "When the match ends, the video goes to your account on its own. Nothing to upload." },
      { title: "Watch and cut", desc: "Watch the whole match, keep your best rallies as clips." },
      { title: "Share", desc: "Send the video to your partners or your coach in one click." },
      { title: "Game analysis", desc: "Stats and movement on the court, to improve your game." },
    ],
  },
  stats: {
    title: "In numbers",
  },
  cta: {
    title: "Your next match, on video.",
    subtitle: "Create your free account, then scan the court's QR code the next time you play.",
    signup: "Create a free account",
    club: "Do you run a club?",
  },
};


const aiFr = {
  hero: {
    title: ["Votre jeu,", "analysé."],
    subtitle: "Les caméras filment vos matchs, l'analyse du jeu vous montre où vous jouez, comment vous vous déplacez et ce qui fait gagner vos points.",
    cta: "Créer un compte gratuit",
    see: "Voir ce qu'elle montre",
    court: "Analyse d'un match : suivi des joueurs, carte de chaleur et vitesse de la balle",
    distance: "Distance parcourue",
    top: "Coup le plus rapide",
    shots: "Coups analysés",
    pause: "Arrêter l'animation",
    play: "Relancer l'animation",
  },
  split: ["Jouez", "Progressez"],
  features: {
    title: ["Ce que l'analyse", "vous montre."],
    items: [
      { title: "Statistiques du match", desc: "Points, jeux et sets, avec les chiffres clés de chaque échange." },
      { title: "Suivi des positions", desc: "Où chaque joueur se place sur le terrain, tout au long du match." },
      { title: "Carte des déplacements", desc: "Les zones que vous couvrez, et celles que vous laissez libres." },
      { title: "Meilleurs moments", desc: "Les plus beaux échanges repérés et coupés pour vous." },
      { title: "Résumé du match", desc: "L'essentiel de la partie en un coup d'œil." },
      { title: "Votre progression", desc: "Comparez vos matchs et suivez votre évolution." },
    ],
  },
  cta: {
    title: "Analysez votre prochain match.",
    subtitle: "Créez votre compte gratuit, jouez sur un terrain équipé et retrouvez l'analyse de votre match.",
    signup: "Créer un compte gratuit",
    how: "Comment ça marche ?",
  },
};
const aiEn: typeof aiFr = {
  hero: {
    title: ["Your game,", "analysed."],
    subtitle: "The cameras film your matches, game analysis shows you where you play, how you move and what wins your points.",
    cta: "Create a free account",
    see: "See what it shows",
    court: "Match analysis: player tracking, heat map and ball speed",
    distance: "Distance covered",
    top: "Fastest shot",
    shots: "Shots analysed",
    pause: "Stop the animation",
    play: "Play the animation",
  },
  split: ["Play", "Improve"],
  features: {
    title: ["What the analysis", "shows you."],
    items: [
      { title: "Match statistics", desc: "Points, games and sets, with the key numbers of every rally." },
      { title: "Position tracking", desc: "Where each player stands on the court, all match long." },
      { title: "Movement map", desc: "The areas you cover, and the ones you leave open." },
      { title: "Best moments", desc: "The best rallies found and cut for you." },
      { title: "Match summary", desc: "The essentials of the match at a glance." },
      { title: "Your progress", desc: "Compare your matches and follow how you improve." },
    ],
  },
  cta: {
    title: "Analyse your next match.",
    subtitle: "Create your free account, play on an equipped court and find the analysis of your match.",
    signup: "Create a free account",
    how: "How does it work?",
  },
};

const aboutFr = {
  hero: { words: ["À propos", "de Spovio"] },
  story: {
    title: ["Né sur le terrain,", "pour les joueurs."],
    values: "Nos valeurs",
  },
  timeline: { title: ["Notre", "parcours."], done: "Fait", now: "En cours" },
  cta: { contact: "Nous contacter" },
};
const aboutEn: typeof aboutFr = {
  hero: { words: ["About", "Spovio"] },
  story: {
    title: ["Born on the court,", "for the players."],
    values: "Our values",
  },
  timeline: { title: ["Our", "journey."], done: "Done", now: "In progress" },
  cta: { contact: "Contact us" },
};

// Connexion : badge sur la dernière méthode utilisée
const authFr = { lastUsed: "Dernière utilisée" };
const authEn: typeof authFr = { lastUsed: "Last used" };

i18n.addResourceBundle("fr", "translation", { howPage: fr, aiPage: aiFr, aboutPage: aboutFr, authPage: authFr }, true, false);
i18n.addResourceBundle("en", "translation", { howPage: en, aiPage: aiEn, aboutPage: aboutEn, authPage: authEn }, true, false);

import { Layout } from "@/components/layout/Layout";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

// CGU SPOVIO SARL – MySmash, version 2.1 (en vigueur au 26 décembre 2026).
// Source : document Google « CONDITIONS GÉNÉRALES D'UTILISATION (CGU) », recopié mot pour mot.
const TermsPage = () => {
    return (
        <Layout>
            <section className="py-32 relative overflow-hidden">
                <div className="container mx-auto px-4 lg:px-8 relative z-10">
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                        className="max-w-4xl mx-auto"
                    >
                        <h1 className="font-display text-3xl md:text-5xl font-bold mb-2">
                            Conditions Générales d'Utilisation (CGU)
                        </h1>
                        <p className="text-lg text-foreground mb-8">SPOVIO SARL – MySmash</p>

                        <div className="prose prose-invert max-w-none space-y-8 text-muted-foreground">
                            <p>En vigueur à compter du 26 décembre 2026 · Version 2.1 · <Link to="/terms/v1" className="text-primary hover:underline">Version 1.0 (archivée)</Link></p>

                            <div className="space-y-4">
                                <p>Les présentes Conditions Générales d'Utilisation (ci-après les « CGU ») régissent l'accès et l'utilisation des services proposés par SPOVIO SARL, notamment à travers son site internet <a href="https://spovio.net" className="text-primary hover:underline">https://spovio.net</a>, sa plateforme MySmash, ses applications et toute interface numérique associée.</p>
                                <p>Elles définissent les droits et obligations de SPOVIO et des utilisateurs de ses services.</p>
                                <p>Les présentes CGU doivent être lues conjointement avec la Politique de confidentialité de SPOVIO et, le cas échéant, les Conditions Générales de Vente et les contrats commerciaux applicables.</p>
                            </div>

                            <div id="article-1" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 1 – PRÉSENTATION DE SPOVIO ET DE SES SERVICES</h2>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">1.1. Présentation de la Société</h3>
                                <p className="mt-2">SPOVIO SARL (ci-après « SPOVIO », « la Société » ou « Nous ») est une entreprise technologique spécialisée dans le développement et l'exploitation de solutions numériques dédiées au sport, combinant captation vidéo, intelligence artificielle, vision par ordinateur et analyse des performances sportives.</p>
                                <p className="mt-2">La Société développe des solutions destinées aux joueurs, entraîneurs, clubs sportifs et organisateurs d'événements.</p>
                                <p className="mt-2">MySmash constitue le premier produit de l'écosystème SPOVIO. Il permet notamment aux joueurs et aux clubs d'accéder à des services de captation, de consultation, de partage et d'analyse vidéo des matchs.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">1.2. Description des services</h3>
                                <p className="mt-2">Selon les équipements installés, les fonctionnalités disponibles et le plan souscrit, SPOVIO peut notamment proposer :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Captation vidéo : enregistrement des matchs et activités sportives au moyen de caméras installées sur les terrains partenaires.</li>
                                    <li>Déclenchement intelligent : activation des enregistrements par QR Code ou dispositifs compatibles.</li>
                                    <li>Plateforme numérique : interface permettant de consulter les vidéos et les fonctionnalités associées.</li>
                                    <li>Stockage Cloud : hébergement et conservation des vidéos et données nécessaires au fonctionnement des services.</li>
                                    <li>Génération de highlights : création automatique d'extraits représentatifs des matchs.</li>
                                    <li>Smart Scoreboard : système intelligent de gestion et d'affichage du score.</li>
                                    <li>Analyse sportive par intelligence artificielle : détection d'événements, génération de statistiques et indicateurs de performance.</li>
                                    <li>Partage vidéo : accès et partage des contenus selon les autorisations et fonctionnalités disponibles.</li>
                                    <li>Streaming en direct : diffusion de matchs lorsque cette fonctionnalité est proposée et activée.</li>
                                </ul>
                                <p className="mt-2">Les fonctionnalités peuvent varier selon les installations, les équipements, les offres commerciales et les évolutions technologiques de SPOVIO.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">1.3. Fonctionnement général</h3>
                                <p className="mt-2">Pour accéder aux services proposés dans un club partenaire, l'Utilisateur peut notamment être amené à :</p>
                                <ol className="list-decimal pl-5 mt-2 space-y-1">
                                    <li>Créer un compte personnel sur la plateforme ;</li>
                                    <li>Se rendre dans un club partenaire disposant des équipements compatibles ;</li>
                                    <li>Scanner le QR Code associé au terrain ;</li>
                                    <li>Sélectionner ou confirmer les informations relatives à la session sportive ;</li>
                                    <li>Déclencher ou autoriser l'enregistrement selon les fonctionnalités disponibles ;</li>
                                    <li>Consulter les vidéos et services associés depuis son compte.</li>
                                </ol>
                                <p className="mt-2">Certaines fonctionnalités peuvent être accessibles sans création de compte, dans les limites définies par SPOVIO.</p>
                                <p className="mt-2">L'accès aux services dépend notamment de la disponibilité des équipements, de la connexion Internet et des conditions techniques nécessaires.</p>
                            </div>

                            <div id="article-2" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 2 – ACCEPTATION DES CONDITIONS D'UTILISATION</h2>
                                <p className="mt-2">L'accès ou l'utilisation des services SPOVIO implique la prise de connaissance et l'acceptation des présentes CGU, dans les conditions prévues par la législation applicable.</p>
                                <p className="mt-2">L'acceptation peut notamment intervenir lors :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>De la création d'un compte utilisateur ;</li>
                                    <li>De l'accès à certaines fonctionnalités de la plateforme ;</li>
                                    <li>De l'utilisation des services de captation vidéo ;</li>
                                    <li>De l'achat de crédits ou de services Premium ;</li>
                                    <li>De la souscription à un abonnement ;</li>
                                    <li>De l'utilisation des espaces professionnels réservés aux clubs.</li>
                                </ul>
                                <p className="mt-2">Lorsque la plateforme prévoit une case d'acceptation, l'Utilisateur doit confirmer son accord par une action positive.</p>
                                <p className="mt-2">L'Utilisateur reconnaît avoir pris connaissance des présentes CGU et des documents complémentaires qui lui sont applicables.</p>
                                <p className="mt-2">L'utilisation des services implique également la consultation de la Politique de confidentialité de SPOVIO.</p>
                                <p className="mt-2">L'Utilisateur qui n'accepte pas les présentes conditions doit s'abstenir d'utiliser les services concernés.</p>
                                <p className="mt-2">Les conditions particulières figurant dans un contrat professionnel, un devis ou une convention acceptée complètent les présentes CGU.</p>
                                <p className="mt-2">En cas de contradiction, les conditions particulières prévalent pour les dispositions commerciales et techniques spécifiquement négociées, dans les limites autorisées par la loi.</p>
                            </div>

                            <div id="article-3" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 3 – CONDITIONS D'ÂGE ET PROTECTION DES MINEURS</h2>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">3.1. Âge minimum pour la création d'un compte</h3>
                                <p className="mt-2">La création et la gestion autonome d'un compte personnel SPOVIO sont réservées aux personnes âgées de dix-huit (18) ans révolus.</p>
                                <p className="mt-2">Les personnes âgées de moins de dix-huit (18) ans sont considérées comme mineures au sens de la législation applicable.</p>
                                <p className="mt-2">Elles ne peuvent souscrire seules à des services payants, accepter des engagements contractuels ou effectuer des opérations nécessitant une capacité juridique que dans les conditions prévues par la législation applicable et avec l'intervention de leur représentant légal lorsque celle-ci est requise.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">3.2. Utilisation des services par les mineurs</h3>
                                <p className="mt-2">L'utilisation des services SPOVIO par des mineurs est soumise au respect des règles applicables à leur protection, à leur représentation légale et au traitement de leurs données personnelles.</p>
                                <p className="mt-2">Lorsque cela est nécessaire, le parent ou représentant légal doit intervenir afin d'autoriser l'utilisation des services concernés.</p>
                                <p className="mt-2">SPOVIO peut mettre en place des procédures spécifiques permettant de vérifier l'identité et la qualité du représentant légal ainsi que les autorisations nécessaires.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">3.3. Captation vidéo et traitement des données personnelles des mineurs</h3>
                                <p className="mt-2">Conformément à l'article 28 de la loi organique tunisienne n° 2004-63 du 27 juillet 2004 relative à la protection des données à caractère personnel, le traitement des données personnelles concernant un enfant est soumis au consentement de son tuteur et à l'autorisation du juge de la famille, sous réserve des dispositions légales applicables.</p>
                                <p className="mt-2">En conséquence, toute captation, conservation, analyse, diffusion ou autre opération de traitement de données personnelles concernant un mineur dans le cadre des services SPOVIO doit respecter les conditions légales applicables.</p>
                                <p className="mt-2">Les clubs partenaires et SPOVIO mettent en œuvre les mesures nécessaires afin de vérifier que les autorisations requises ont été obtenues avant la mise en œuvre du traitement concerné, selon la répartition de leurs responsabilités.</p>
                                <p className="mt-2">Le simple fait de participer à un match, de scanner un QR Code, d'accéder à un terrain équipé ou d'accepter les présentes CGU ne constitue pas, à lui seul, une autorisation suffisante pour traiter les données personnelles d'un mineur.</p>
                                <p className="mt-2">En l'absence des autorisations légalement nécessaires, SPOVIO peut refuser, suspendre ou désactiver les fonctionnalités impliquant le traitement des données personnelles du mineur.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">3.4. Responsabilité des représentants légaux</h3>
                                <p className="mt-2">Les parents ou représentants légaux sont invités à accompagner les mineurs dans l'utilisation des services SPOVIO et à veiller au respect de leurs droits.</p>
                                <p className="mt-2">Ils peuvent contacter SPOVIO afin d'obtenir des informations ou d'exercer les droits reconnus par la législation applicable concernant les données personnelles des mineurs.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">3.5. Protection de l'intérêt supérieur de l'enfant</h3>
                                <p className="mt-2">SPOVIO accorde une attention particulière à la protection de la vie privée, de l'image et des données personnelles des mineurs.</p>
                                <p className="mt-2">Toute utilisation des services impliquant un mineur doit respecter son intérêt supérieur et les dispositions légales relatives à la protection de l'enfance.</p>
                            </div>

                            <div id="article-4" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 4 – INSCRIPTION, COMPTE UTILISATEUR ET SÉCURITÉ</h2>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">4.1. Création de compte</h3>
                                <p className="mt-2">L'accès à certaines fonctionnalités nécessite la création d'un compte SPOVIO.</p>
                                <p className="mt-2">L'Utilisateur s'engage à fournir des informations exactes, complètes et à jour, notamment son adresse e-mail et les informations nécessaires à l'identification de son compte.</p>
                                <p className="mt-2">Chaque Utilisateur est responsable de l'exactitude des informations communiquées.</p>
                                <p className="mt-2">L'Utilisateur s'engage à ne pas créer de compte en utilisant l'identité d'un tiers sans autorisation.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">4.2. Sécurité du compte</h3>
                                <p className="mt-2">L'Utilisateur est responsable de la confidentialité de ses identifiants et de la sécurité de son compte.</p>
                                <p className="mt-2">Il s'engage notamment à :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Ne pas communiquer ses identifiants à des personnes non autorisées ;</li>
                                    <li>Ne pas utiliser le compte d'un tiers sans autorisation ;</li>
                                    <li>Informer rapidement SPOVIO en cas de suspicion d'accès non autorisé ;</li>
                                    <li>Maintenir ses informations personnelles à jour ;</li>
                                    <li>Utiliser un mot de passe suffisamment sécurisé.</li>
                                </ul>
                                <p className="mt-2">Toute activité réalisée depuis un compte est présumée avoir été effectuée par son titulaire, sous réserve de la preuve d'un accès frauduleux ou non autorisé.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">4.3. Suspension préventive</h3>
                                <p className="mt-2">SPOVIO peut suspendre temporairement un compte en cas de suspicion raisonnable de fraude, d'utilisation abusive, de violation des présentes CGU ou de menace pour la sécurité de la plateforme.</p>
                                <p className="mt-2">Lorsque cela est possible, l'Utilisateur est informé de la mesure et de ses motifs.</p>
                                <p className="mt-2">La suspension est limitée à ce qui est nécessaire pour protéger la plateforme, les Utilisateurs et les tiers.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">4.4. Récupération du compte</h3>
                                <p className="mt-2">En cas de perte d'accès, l'Utilisateur peut utiliser les fonctionnalités de récupération proposées par la plateforme ou contacter SPOVIO.</p>
                                <p className="mt-2">La Société peut demander des informations raisonnables permettant de vérifier l'identité du demandeur avant de rétablir l'accès.</p>
                            </div>

                            <div id="article-5" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 5 – CAPTATION VIDÉO, INFORMATION ET AUTORISATIONS</h2>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">5.1. Présence de caméras</h3>
                                <p className="mt-2">Les installations sportives partenaires de SPOVIO peuvent être équipées de caméras permettant l'enregistrement des matchs et activités sportives.</p>
                                <p className="mt-2">Les Utilisateurs sont informés que l'utilisation de ces installations peut entraîner la captation de leur image, de leurs mouvements et de leur activité sportive.</p>
                                <p className="mt-2">Une information visible et appropriée doit être mise à disposition des joueurs et visiteurs concernant la présence des dispositifs de captation.</p>
                                <p className="mt-2">Les installations sont mises en œuvre dans le respect des formalités, déclarations et autorisations éventuellement requises par la réglementation applicable, notamment auprès de l'Instance Nationale de Protection des Données à Caractère Personnel (INPDP).</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">5.2. Déclenchement par QR Code</h3>
                                <p className="mt-2">Le QR Code peut permettre à un Utilisateur de sélectionner un terrain, de déclencher un enregistrement ou d'accéder à une session sportive.</p>
                                <p className="mt-2">Le déclenchement technique d'un enregistrement par QR Code ne constitue pas, à lui seul, le consentement de tous les participants à la captation, à la diffusion publique ou à toute autre utilisation de leur image.</p>
                                <p className="mt-2">Les autorisations et bases juridiques nécessaires doivent être établies conformément à la réglementation applicable.</p>
                                <p className="mt-2">L'Utilisateur qui déclenche un enregistrement s'engage à respecter les droits des autres participants et à ne pas utiliser le dispositif de manière abusive.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">5.3. Information des participants</h3>
                                <p className="mt-2">Avant le début de l'enregistrement, les participants doivent être informés de manière appropriée :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>De la présence des caméras ;</li>
                                    <li>De l'identité du responsable du traitement ou des responsables concernés ;</li>
                                    <li>Des finalités de la captation ;</li>
                                    <li>Des modalités d'accès aux vidéos ;</li>
                                    <li>Des conditions de partage et de diffusion ;</li>
                                    <li>Des destinataires éventuels des contenus ;</li>
                                    <li>Des moyens permettant d'exercer leurs droits ;</li>
                                    <li>Des modalités de contact.</li>
                                </ul>
                                <p className="mt-2">Les informations détaillées sont précisées dans la Politique de confidentialité et, le cas échéant, sur les supports d'information affichés dans les établissements partenaires.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">5.4. Distinction des finalités</h3>
                                <p className="mt-2">Les traitements effectués dans le cadre des services SPOVIO peuvent répondre à différentes finalités, notamment :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>L'enregistrement d'un match à la demande des participants ;</li>
                                    <li>La consultation et le téléchargement d'une vidéo ;</li>
                                    <li>La génération automatique d'extraits ;</li>
                                    <li>L'analyse sportive par intelligence artificielle ;</li>
                                    <li>Le partage privé d'un contenu ;</li>
                                    <li>La diffusion en direct ou publique ;</li>
                                    <li>La communication promotionnelle.</li>
                                </ul>
                                <p className="mt-2">Ces finalités sont distinguées dans les informations fournies aux personnes concernées.</p>
                                <p className="mt-2">Lorsque plusieurs bases juridiques ou autorisations sont nécessaires, chacune est traitée conformément à la réglementation applicable.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">5.5. Diffusion publique</h3>
                                <p className="mt-2">La diffusion d'un match en direct ou la mise à disposition publique d'une vidéo nécessite le respect des autorisations et des bases juridiques applicables.</p>
                                <p className="mt-2">Le simple fait de participer à un match enregistré ne vaut pas autorisation générale d'utiliser son image à des fins publicitaires, commerciales ou promotionnelles.</p>
                                <p className="mt-2">Toute réutilisation à des fins de communication commerciale fait l'objet d'une autorisation ou d'une autre base juridique valable lorsque celle-ci est requise.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">5.6. Absence d'enregistrement audio</h3>
                                <p className="mt-2">Les dispositifs de captation mis en œuvre par SPOVIO ne sont pas destinés à enregistrer les conversations privées des participants.</p>
                                <p className="mt-2">Les traitements vidéo sont réalisés conformément aux restrictions légales applicables aux installations concernées.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">5.7. Demande de restriction ou de suppression</h3>
                                <p className="mt-2">Toute personne concernée peut contacter SPOVIO pour demander des informations, une restriction de diffusion ou l'exercice de ses droits concernant une vidéo dans laquelle elle apparaît.</p>
                                <p className="mt-2">Les demandes sont examinées conformément à la réglementation applicable et aux droits des autres personnes éventuellement présentes dans la vidéo.</p>
                            </div>

                            <div id="article-6" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 6 – RESPONSABILITÉS DES CLUBS PARTENAIRES</h2>
                                <p className="mt-2">Les clubs utilisant les solutions SPOVIO jouent un rôle essentiel dans l'exploitation des équipements installés dans leurs établissements.</p>
                                <p className="mt-2">Chaque club partenaire s'engage notamment à :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Disposer des autorisations nécessaires à l'installation et à l'exploitation des équipements ;</li>
                                    <li>Vérifier les formalités réglementaires applicables aux dispositifs de captation ;</li>
                                    <li>Informer les joueurs et visiteurs de la présence des caméras ;</li>
                                    <li>Mettre en place les procédures nécessaires au recueil des autorisations requises ;</li>
                                    <li>Informer les participants des conditions d'enregistrement et de diffusion ;</li>
                                    <li>Utiliser les équipements conformément aux instructions communiquées ;</li>
                                    <li>Préserver la sécurité des équipements installés ;</li>
                                    <li>Ne pas permettre un accès non autorisé aux contenus vidéo ;</li>
                                    <li>Signaler rapidement les incidents techniques ou de sécurité à SPOVIO ;</li>
                                    <li>Coopérer avec SPOVIO dans le traitement des demandes relatives aux données personnelles.</li>
                                </ul>
                                <p className="mt-2">Les responsabilités respectives du club et de SPOVIO concernant les traitements de données personnelles sont déterminées selon les finalités poursuivies et les moyens effectivement mis en œuvre par chacun.</p>
                                <p className="mt-2">Selon les opérations concernées, les parties peuvent agir en qualité de responsables de traitement distincts, de responsables conjoints ou de responsable de traitement et sous-traitant.</p>
                                <p className="mt-2">Ces rôles sont précisés, lorsque nécessaire, dans un accord spécifique relatif à la protection des données.</p>
                                <p className="mt-2">Les conditions d'installation, de maintenance, de propriété du matériel, de facturation, d'assistance et de disponibilité des services peuvent être définies dans un contrat professionnel distinct.</p>
                            </div>

                            <div id="article-7" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 7 – UTILISATION DE LA PLATEFORME ET DIFFUSION DES MATCHS</h2>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">7.1. Utilisation personnelle</h3>
                                <p className="mt-2">Les services sont destinés à une utilisation conforme à leur objet sportif et aux fonctionnalités autorisées.</p>
                                <p className="mt-2">L'Utilisateur ne peut utiliser la plateforme pour surveiller, filmer ou diffuser des matchs auxquels il ne participe pas, sauf autorisation appropriée des personnes concernées et respect des règles applicables.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">7.2. Restrictions d'utilisation</h3>
                                <p className="mt-2">Il est notamment interdit de :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Déclencher intentionnellement l'enregistrement d'un match sans autorisation ;</li>
                                    <li>Accéder aux vidéos d'autres Utilisateurs sans habilitation ;</li>
                                    <li>Diffuser publiquement des vidéos sans disposer des droits et autorisations nécessaires ;</li>
                                    <li>Utiliser les fonctionnalités de streaming à des fins de surveillance non autorisée ;</li>
                                    <li>Contourner les restrictions techniques de la plateforme ;</li>
                                    <li>Extraire massivement les données ou les contenus ;</li>
                                    <li>Perturber le fonctionnement des équipements ou des services ;</li>
                                    <li>Utiliser les services à des fins frauduleuses ou illicites ;</li>
                                    <li>Porter atteinte aux droits ou à la vie privée d'autres personnes.</li>
                                </ul>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">7.3. Partage des contenus</h3>
                                <p className="mt-2">Le partage d'une vidéo est soumis aux droits des personnes qui y apparaissent et aux conditions d'accès définies par SPOVIO.</p>
                                <p className="mt-2">L'Utilisateur qui partage une vidéo s'engage à disposer des autorisations nécessaires pour cette opération.</p>
                                <p className="mt-2">SPOVIO peut limiter ou désactiver les fonctionnalités de partage lorsqu'une situation est susceptible de porter atteinte aux droits des personnes concernées.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">7.4. Utilisation abusive</h3>
                                <p className="mt-2">Toute utilisation frauduleuse ou contraire aux présentes CGU peut entraîner la suspension ou la suppression du compte concerné, sans préjudice des recours légalement disponibles.</p>
                            </div>

                            <div id="article-8" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 8 – CONTENUS UTILISATEURS, VIDÉOS ET DROITS D'UTILISATION</h2>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">8.1. Droits sur les contenus</h3>
                                <p className="mt-2">Les Utilisateurs conservent les droits dont ils disposent sur leurs contenus personnels, sous réserve des droits des autres participants et des tiers.</p>
                                <p className="mt-2">Les vidéos enregistrées peuvent également contenir des éléments appartenant à des clubs, organisateurs ou autres personnes.</p>
                                <p className="mt-2">L'enregistrement d'une vidéo ne confère pas automatiquement à un Utilisateur la propriété exclusive de son contenu.</p>
                                <p className="mt-2">La présence d'une personne dans une vidéo ne transfère pas à SPOVIO la propriété de son image ni les droits dont cette personne dispose.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">8.2. Accès et téléchargement des vidéos</h3>
                                <p className="mt-2">L'accès à une vidéo est accordé conformément aux fonctionnalités de la plateforme, aux autorisations applicables et aux droits des personnes concernées.</p>
                                <p className="mt-2">Le téléchargement d'une vidéo est soumis aux conditions d'utilisation de la plateforme et au respect des droits à l'image, de la vie privée et des autres droits éventuellement applicables.</p>
                                <p className="mt-2">L'Utilisateur qui télécharge une vidéo est responsable de son utilisation ultérieure et s'engage à ne pas la diffuser ou l'exploiter en violation des droits des tiers.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">8.3. Licence technique accordée à SPOVIO</h3>
                                <p className="mt-2">Dans la mesure strictement nécessaire à la fourniture des services et pour la durée nécessaire aux finalités concernées, l'Utilisateur autorise SPOVIO à effectuer les opérations techniques suivantes sur les contenus auxquels il a légalement accès :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Héberger et stocker les contenus ;</li>
                                    <li>Effectuer les opérations techniques de traitement vidéo ;</li>
                                    <li>Générer des extraits et highlights ;</li>
                                    <li>Produire les statistiques demandées ou prévues par le service ;</li>
                                    <li>Transmettre les contenus aux Utilisateurs autorisés ;</li>
                                    <li>Réaliser les opérations techniques nécessaires à la maintenance et à la sécurité.</li>
                                </ul>
                                <p className="mt-2">Cette autorisation est non exclusive et ne constitue pas un transfert de propriété intellectuelle à SPOVIO.</p>
                                <p className="mt-2">Elle ne confère pas à SPOVIO un droit général d'exploitation commerciale des images des participants.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">8.4. Utilisation promotionnelle</h3>
                                <p className="mt-2">Toute utilisation d'une vidéo, d'une photographie ou de l'image identifiable d'un participant à des fins publicitaires, promotionnelles ou de communication commerciale nécessite une autorisation distincte ou une autre base juridique valable lorsque celle-ci est requise.</p>
                                <p className="mt-2">L'accès aux services ou l'acceptation des présentes CGU ne constitue pas une autorisation générale de réutilisation promotionnelle.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">8.5. Responsabilité des Utilisateurs</h3>
                                <p className="mt-2">Les Utilisateurs garantissent disposer des droits et autorisations nécessaires pour les contenus qu'ils importent, partagent ou diffusent.</p>
                                <p className="mt-2">Ils s'interdisent de publier des contenus portant atteinte aux droits d'autrui, à la vie privée ou à la réglementation applicable.</p>
                            </div>

                            <div id="article-9" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 9 – DONNÉES PERSONNELLES ET CONFIDENTIALITÉ</h2>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">9.1. Données collectées</h3>
                                <p className="mt-2">Dans le cadre de ses activités, SPOVIO peut collecter et traiter différentes catégories de données personnelles, notamment :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Données d'identification : nom, prénom, adresse e-mail et informations de compte ;</li>
                                    <li>Données de connexion : identifiants techniques, adresse IP et journaux d'activité ;</li>
                                    <li>Données relatives aux matchs : vidéos, images et informations liées aux sessions sportives ;</li>
                                    <li>Données d'utilisation : interactions avec les fonctionnalités de la plateforme ;</li>
                                    <li>Données sportives : statistiques, indicateurs et résultats issus des analyses vidéo ;</li>
                                    <li>Données de facturation : informations nécessaires à la gestion des services payants et transactions.</li>
                                </ul>
                                <p className="mt-2">La collecte est limitée aux données nécessaires aux finalités poursuivies.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">9.2. Finalités des traitements</h3>
                                <p className="mt-2">Les données peuvent être traitées pour :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Créer et gérer les comptes utilisateurs ;</li>
                                    <li>Fournir les services de captation et de consultation vidéo ;</li>
                                    <li>Héberger et traiter les contenus ;</li>
                                    <li>Générer des highlights et des statistiques ;</li>
                                    <li>Fournir les fonctionnalités d'analyse sportive ;</li>
                                    <li>Assurer le fonctionnement et la sécurité de la plateforme ;</li>
                                    <li>Gérer les abonnements, crédits, paiements et factures ;</li>
                                    <li>Fournir une assistance technique ;</li>
                                    <li>Améliorer les services conformément aux règles applicables ;</li>
                                    <li>Respecter les obligations légales et réglementaires.</li>
                                </ul>
                                <p className="mt-2">Toute nouvelle finalité incompatible avec celles initialement communiquées fait l'objet des vérifications et formalités nécessaires.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">9.3. Bases juridiques</h3>
                                <p className="mt-2">Les traitements de données personnelles sont fondés, selon leur nature et les circonstances, sur les bases juridiques prévues par la réglementation applicable.</p>
                                <p className="mt-2">Il peut notamment s'agir :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Du consentement de la personne concernée ;</li>
                                    <li>De l'exécution d'un contrat ou de mesures précontractuelles ;</li>
                                    <li>Du respect d'une obligation légale ;</li>
                                    <li>D'une autre base juridique légalement applicable.</li>
                                </ul>
                                <p className="mt-2">Lorsque le consentement constitue la base juridique du traitement, il est recueilli dans les conditions prévues par la législation applicable et peut être retiré conformément à celle-ci.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">9.4. Prestataires et sous-traitants</h3>
                                <p className="mt-2">SPOVIO peut faire appel à des prestataires spécialisés dans :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>L'hébergement Cloud ;</li>
                                    <li>Le stockage de données ;</li>
                                    <li>Le traitement et l'encodage vidéo ;</li>
                                    <li>La diffusion de contenus ;</li>
                                    <li>L'infrastructure informatique ;</li>
                                    <li>La maintenance et la sécurité ;</li>
                                    <li>Les services de communication et de notification.</li>
                                </ul>
                                <p className="mt-2">Ces prestataires peuvent traiter certaines données pour le compte de SPOVIO, dans le cadre de leurs missions et conformément aux exigences contractuelles et légales applicables.</p>
                                <p className="mt-2">SPOVIO veille à encadrer ces interventions par des garanties appropriées.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">9.5. Transferts internationaux</h3>
                                <p className="mt-2">Lorsque les données personnelles sont hébergées ou traitées en dehors du territoire tunisien, SPOVIO veille au respect des règles applicables aux transferts internationaux de données.</p>
                                <p className="mt-2">Lorsque le RGPD s'applique, les transferts concernés sont encadrés conformément à son chapitre V.</p>
                                <p className="mt-2">Les transferts internationaux relevant de la législation tunisienne sont également soumis aux formalités et garanties prévues par cette législation.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">9.6. Sécurité des données</h3>
                                <p className="mt-2">SPOVIO met en œuvre des mesures techniques et organisationnelles raisonnables et proportionnées afin de protéger les données personnelles contre :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>L'accès non autorisé ;</li>
                                    <li>La perte ou la destruction accidentelle ;</li>
                                    <li>L'altération ;</li>
                                    <li>La divulgation non autorisée ;</li>
                                    <li>Toute autre forme de traitement illicite.</li>
                                </ul>
                                <p className="mt-2">Ces mesures peuvent notamment comprendre la gestion des accès, la sécurisation des infrastructures, les sauvegardes et les dispositifs de surveillance technique.</p>
                                <p className="mt-2">Aucun système informatique ne pouvant garantir une sécurité absolue, SPOVIO ne peut promettre une protection infaillible contre tous les risques.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">9.7. Durées de conservation</h3>
                                <p className="mt-2">Les données sont conservées pendant des durées proportionnées aux finalités poursuivies et aux obligations légales applicables.</p>
                                <p className="mt-2">Les durées applicables aux comptes, vidéos, statistiques, journaux techniques et données de facturation sont précisées dans la Politique de confidentialité de SPOVIO.</p>
                                <p className="mt-2">À l'expiration des durées applicables, les données sont supprimées, anonymisées ou archivées lorsque la réglementation le permet ou l'exige.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">9.8. Exercice des droits</h3>
                                <p className="mt-2">Les personnes concernées peuvent exercer, selon les conditions prévues par la réglementation applicable, leurs droits notamment :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>D'accès ;</li>
                                    <li>De rectification ;</li>
                                    <li>De mise à jour ;</li>
                                    <li>D'opposition, lorsque ce droit est applicable ;</li>
                                    <li>De suppression, lorsque les conditions légales sont réunies ;</li>
                                    <li>De retrait du consentement lorsque le traitement repose sur celui-ci ;</li>
                                    <li>De limitation du traitement lorsque ce droit est applicable.</li>
                                </ul>
                                <p className="mt-2">Les demandes peuvent être adressées à :</p>
                                <p className="mt-2"><a href="mailto:contact@spovio.net" className="text-primary hover:underline">contact@spovio.net</a></p>
                                <p className="mt-2">SPOVIO peut demander les informations nécessaires pour vérifier l'identité du demandeur et traiter sa demande.</p>
                                <p className="mt-2">Les droits des autres personnes apparaissant dans une vidéo sont également pris en compte lors de l'examen d'une demande.</p>
                            </div>

                            <div id="article-10" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 10 – PLANS DE SERVICE, TARIFICATION ET PAIEMENT</h2>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.1. Généralités</h3>
                                <p className="mt-2">SPOVIO propose des services gratuits et payants selon le profil de l'Utilisateur, le plan souscrit et les fonctionnalités disponibles.</p>
                                <p className="mt-2">Les offres peuvent évoluer au fur et à mesure du développement de la plateforme.</p>
                                <p className="mt-2">Les caractéristiques, prix et conditions applicables sont communiqués sur le site officiel, dans l'interface de souscription ou dans les propositions commerciales.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.2. Plan Gratuit</h3>
                                <p className="mt-2">Le Plan Gratuit permet aux Utilisateurs de créer un compte et d'accéder à certaines fonctionnalités sans frais.</p>
                                <p className="mt-2">Selon les services disponibles, il peut notamment permettre :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>La consultation de diffusions en direct ;</li>
                                    <li>L'accès aux vidéos mises à disposition ;</li>
                                    <li>La consultation de contenus avec un filigrane (watermark) SPOVIO ;</li>
                                    <li>L'accès à certaines fonctionnalités limitées de la plateforme.</li>
                                </ul>
                                <p className="mt-2">Les vidéos accessibles dans le cadre du Plan Gratuit peuvent être soumises à des restrictions de téléchargement, de stockage et de partage.</p>
                                <p className="mt-2">Le périmètre du Plan Gratuit est précisé sur la plateforme.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.3. Offres destinées aux clubs (B2B)</h3>
                                <p className="mt-2">SPOVIO peut proposer plusieurs formules professionnelles.</p>
                                <p className="mt-4 font-semibold text-foreground">Offre Standard :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Accès à l'espace professionnel ;</li>
                                    <li>Enregistrement vidéo sur les terrains équipés ;</li>
                                    <li>Consultation et partage des contenus ;</li>
                                    <li>Génération de highlights selon disponibilité.</li>
                                </ul>
                                <p className="mt-4 font-semibold text-foreground">Offre Premium :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Fonctionnalités de l'offre Standard ;</li>
                                    <li>Services avancés de traitement vidéo ;</li>
                                    <li>Analyses sportives et statistiques ;</li>
                                    <li>Accès étendu aux fonctionnalités disponibles ;</li>
                                    <li>Services complémentaires selon les conditions commerciales.</li>
                                </ul>
                                <p className="mt-2">Les caractéristiques, limites et tarifs de chaque offre sont communiqués dans la grille tarifaire ou le contrat commercial.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.4. Services payants pour les joueurs</h3>
                                <p className="mt-2">Les joueurs peuvent accéder à des services complémentaires payants au moyen de crédits ou d'autres mécanismes proposés par SPOVIO.</p>
                                <p className="mt-2">Les crédits peuvent notamment être obtenus auprès de leur club partenaire.</p>
                                <p className="mt-2">Lorsque le système de distribution des crédits est géré par le club, les conditions de vente et de paiement applicables sont précisées par celui-ci.</p>
                                <p className="mt-2">Aucun paiement en ligne direct n'est demandé au joueur lorsque cette fonctionnalité n'est pas proposée par la plateforme.</p>
                                <p className="mt-2">Les prix, conditions d'utilisation et éventuelles restrictions sont affichés avant l'achat ou l'utilisation du service payant.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.5. Tarification</h3>
                                <p className="mt-2">Les prix sont communiqués sur le site officiel, dans l'interface de souscription ou dans les propositions commerciales.</p>
                                <p className="mt-2">Ils peuvent varier selon :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Le nombre de terrains ;</li>
                                    <li>Le plan souscrit ;</li>
                                    <li>Le volume de vidéos ;</li>
                                    <li>Les capacités de stockage et de traitement ;</li>
                                    <li>Les services complémentaires ;</li>
                                    <li>La durée de l'engagement.</li>
                                </ul>
                                <p className="mt-2">Les prix sont exprimés en dinars tunisiens (TND), sauf indication contraire.</p>
                                <p className="mt-2">Les taxes applicables sont précisées conformément à la réglementation en vigueur.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.6. Paiement</h3>
                                <p className="mt-2">Les moyens de paiement proposés peuvent inclure :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Le virement bancaire ;</li>
                                    <li>Le paiement électronique ;</li>
                                    <li>Tout autre moyen accepté par SPOVIO.</li>
                                </ul>
                                <p className="mt-2">Pour les clients professionnels, les modalités de paiement sont définies dans les devis, factures ou contrats commerciaux.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.7. Abonnements et renouvellement</h3>
                                <p className="mt-2">Les abonnements sont conclus pour la durée indiquée lors de la souscription.</p>
                                <p className="mt-2">Les modalités de renouvellement automatique, lorsqu'elles existent, sont communiquées préalablement et nécessitent l'accord du client.</p>
                                <p className="mt-2">Les modalités de résiliation sont précisées lors de la souscription ou dans le contrat applicable.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.8. Crédits numériques</h3>
                                <p className="mt-2">Les crédits permettent d'accéder à certaines prestations payantes, notamment le traitement vidéo et les fonctionnalités d'analyse.</p>
                                <p className="mt-2">Ils sont associés au compte ou à l'espace utilisateur concerné et ne peuvent être transférés ou convertis en espèces, sauf disposition légale contraire.</p>
                                <p className="mt-2">Une éventuelle durée de validité est communiquée avant l'achat.</p>
                                <p className="mt-2">Un crédit est considéré comme consommé lorsque la prestation correspondante a été effectivement fournie conformément aux caractéristiques annoncées.</p>
                                <p className="mt-2">En cas d'échec technique empêchant la fourniture de la prestation payée, SPOVIO examine la demande de rétablissement du crédit ou de remboursement selon les circonstances et les droits impératifs applicables.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.9. Facturation</h3>
                                <p className="mt-2">Les factures sont établies conformément aux obligations fiscales et légales applicables.</p>
                                <p className="mt-2">L'Utilisateur ou le client professionnel doit fournir des informations exactes pour l'établissement des factures.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.10. Retard et défaut de paiement</h3>
                                <p className="mt-2">En cas de défaut de paiement, SPOVIO peut notifier le client et lui accorder un délai raisonnable pour régulariser sa situation.</p>
                                <p className="mt-2">À défaut de régularisation, SPOVIO peut suspendre les fonctionnalités payantes ou résilier l'abonnement conformément aux conditions contractuelles applicables et à la réglementation en vigueur.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.11. Remboursement</h3>
                                <p className="mt-2">Les demandes de remboursement sont examinées selon la nature du service, son état d'exécution et les dispositions légales applicables.</p>
                                <p className="mt-2">Aucune clause du présent article ne limite les droits impératifs des consommateurs.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.12. Modification des offres</h3>
                                <p className="mt-2">SPOVIO peut faire évoluer les tarifs et les fonctionnalités de ses offres.</p>
                                <p className="mt-2">Toute modification tarifaire concernant un abonnement en cours est communiquée préalablement au client.</p>
                                <p className="mt-2">Lorsque la modification nécessite un nouvel accord, celui-ci est sollicité avant sa mise en œuvre.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.13. Fonctionnalités expérimentales</h3>
                                <p className="mt-2">Certaines fonctionnalités peuvent être proposées en version bêta, expérimentale ou en cours de développement.</p>
                                <p className="mt-2">Leur disponibilité, leurs performances et leurs caractéristiques peuvent évoluer.</p>
                                <p className="mt-2">Sauf engagement contractuel spécifique, ces fonctionnalités sont fournies sans garantie de disponibilité permanente ou de résultats déterminés.</p>
                            </div>

                            <div id="article-11" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 11 – DISPONIBILITÉ DES SERVICES ET LIMITATION DE RESPONSABILITÉ</h2>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">11.1. Disponibilité des services</h3>
                                <p className="mt-2">SPOVIO met en œuvre des moyens raisonnables pour assurer le bon fonctionnement de sa plateforme et de ses services.</p>
                                <p className="mt-2">Toutefois, certains services dépendent d'équipements, de réseaux de télécommunication, de connexions Internet et de prestataires techniques externes.</p>
                                <p className="mt-2">SPOVIO ne garantit pas une disponibilité permanente et ininterrompue de l'ensemble des fonctionnalités.</p>
                                <p className="mt-2">Des interruptions temporaires peuvent notamment survenir en raison :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>D'opérations de maintenance ;</li>
                                    <li>De mises à jour techniques ;</li>
                                    <li>D'incidents matériels ;</li>
                                    <li>De défaillances réseau ;</li>
                                    <li>D'incidents affectant les prestataires externes ;</li>
                                    <li>De circonstances indépendantes de la volonté de SPOVIO.</li>
                                </ul>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">11.2. Enregistrements et traitements vidéo</h3>
                                <p className="mt-2">SPOVIO met en œuvre des moyens raisonnables pour assurer le fonctionnement des systèmes de captation et de traitement vidéo.</p>
                                <p className="mt-2">Toutefois, certains enregistrements peuvent être incomplets, indisponibles ou de qualité réduite en raison de conditions techniques ou environnementales.</p>
                                <p className="mt-2">La Société ne garantit pas que chaque match donnera lieu à un enregistrement intégral ou à la génération systématique de tous les extraits attendus, sauf engagement contractuel spécifique.</p>
                                <p className="mt-2">En cas d'incident empêchant la fourniture d'une prestation payante, les modalités de traitement de la demande sont déterminées conformément à l'article 10 et aux contrats applicables.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">11.3. Analyses et statistiques sportives</h3>
                                <p className="mt-2">Les analyses et statistiques générées par les systèmes d'intelligence artificielle et de vision par ordinateur sont fournies à titre informatif.</p>
                                <p className="mt-2">Elles peuvent présenter des erreurs ou des imprécisions en fonction :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Des conditions de captation ;</li>
                                    <li>De la qualité des images ;</li>
                                    <li>De la position des caméras ;</li>
                                    <li>Des mouvements des joueurs ;</li>
                                    <li>Des limites technologiques des modèles utilisés ;</li>
                                    <li>Des conditions de traitement des données.</li>
                                </ul>
                                <p className="mt-2">Elles ne constituent pas une certification officielle, un avis médical, une décision arbitrale officielle ou une garantie de performance sportive.</p>
                                <p className="mt-2">Les résultats générés ne doivent pas être considérés comme une vérité absolue.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">11.4. Limitation de responsabilité</h3>
                                <p className="mt-2">Sous réserve des dispositions impératives applicables, SPOVIO ne saurait être tenue responsable des dommages résultant exclusivement :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>D'une utilisation non conforme des services par l'Utilisateur ;</li>
                                    <li>D'une mauvaise utilisation des équipements par le club ;</li>
                                    <li>D'une défaillance d'un équipement ou service tiers échappant à son contrôle raisonnable ;</li>
                                    <li>D'une interruption du réseau Internet ;</li>
                                    <li>D'informations erronées fournies par l'Utilisateur ;</li>
                                    <li>D'un accès frauduleux imputable à un manquement de l'Utilisateur à ses obligations de sécurité ;</li>
                                    <li>D'un événement de force majeure.</li>
                                </ul>
                                <p className="mt-2">SPOVIO ne saurait être exonérée de ses obligations légales concernant les dommages résultant de ses propres manquements.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">11.5. Responsabilité légale</h3>
                                <p className="mt-2">Aucune disposition du présent article ne saurait exclure ou limiter la responsabilité de SPOVIO dans les cas où une telle exclusion ou limitation est interdite par la législation applicable.</p>
                            </div>

                            <div id="article-12" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 12 – AVIS, COMMENTAIRES ET SIGNALEMENTS</h2>
                                <p className="mt-2">SPOVIO peut permettre aux Utilisateurs de publier des avis, commentaires ou retours d'expérience concernant la plateforme et les services proposés.</p>
                                <p className="mt-2">Les Utilisateurs s'engagent à publier des contenus licites et respectueux des droits des tiers.</p>
                                <p className="mt-2">Il est notamment interdit de publier des contenus :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Diffamatoires ou injurieux ;</li>
                                    <li>Discriminatoires ou menaçants ;</li>
                                    <li>Frauduleux ou trompeurs ;</li>
                                    <li>Portant atteinte à la vie privée ;</li>
                                    <li>Violant des droits de propriété intellectuelle ;</li>
                                    <li>Contenant des informations personnelles divulguées sans autorisation ;</li>
                                    <li>Incitant à des comportements illicites.</li>
                                </ul>
                                <p className="mt-2">SPOVIO peut retirer ou rendre inaccessible un contenu manifestement illicite ou contraire aux présentes CGU, conformément aux règles applicables.</p>
                                <p className="mt-2">Tout Utilisateur peut signaler un contenu problématique à :</p>
                                <p className="mt-2"><a href="mailto:contact@spovio.net" className="text-primary hover:underline">contact@spovio.net</a></p>
                            </div>

                            <div id="article-13" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 13 – POLITIQUE DE CONFIDENTIALITÉ ET COMMUNICATIONS</h2>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">13.1. Politique de confidentialité</h3>
                                <p className="mt-2">La Politique de confidentialité de SPOVIO fait partie intégrante du cadre contractuel applicable à l'utilisation des services.</p>
                                <p className="mt-2">Elle précise notamment :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Les catégories de données collectées ;</li>
                                    <li>Les finalités des traitements ;</li>
                                    <li>Les bases juridiques applicables ;</li>
                                    <li>Les destinataires des données ;</li>
                                    <li>Les durées de conservation ;</li>
                                    <li>Les transferts internationaux éventuels ;</li>
                                    <li>Les droits des personnes concernées ;</li>
                                    <li>Les modalités de contact et de réclamation.</li>
                                </ul>
                                <p className="mt-2">En cas de contradiction, les dispositions légales applicables prévalent.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">13.2. Communications opérationnelles</h3>
                                <p className="mt-2">SPOVIO peut envoyer les communications nécessaires au fonctionnement des services, notamment :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Les confirmations d'inscription ;</li>
                                    <li>Les notifications de sécurité ;</li>
                                    <li>Les informations relatives aux transactions ;</li>
                                    <li>Les changements importants concernant les services ;</li>
                                    <li>Les notifications relatives aux comptes ;</li>
                                    <li>Les informations nécessaires à la fourniture des services.</li>
                                </ul>
                                <p className="mt-2">Ces communications peuvent être adressées par e-mail depuis l'adresse <a href="mailto:contact@spovio.net" className="text-primary hover:underline">contact@spovio.net</a>, par téléphone, par WhatsApp ou via le centre de notifications de la plateforme.</p>
                                <p className="mt-2">Ces communications sont distinctes des communications commerciales.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">13.3. Communications marketing</h3>
                                <p className="mt-2">SPOVIO peut proposer aux Utilisateurs de recevoir des informations commerciales, des actualités, des offres promotionnelles et des communications marketing par e-mail, par téléphone, par WhatsApp ou via les notifications de la plateforme.</p>
                                <p className="mt-2">L'inscription à ces communications repose sur un consentement distinct lorsque celui-ci est requis.</p>
                                <p className="mt-2">L'Utilisateur peut retirer son consentement à tout moment en utilisant le lien de désinscription présent dans les communications ou en contactant <a href="mailto:contact@spovio.net" className="text-primary hover:underline">contact@spovio.net</a>.</p>
                                <p className="mt-2">Le retrait du consentement marketing n'affecte pas l'accès aux services essentiels de SPOVIO.</p>
                            </div>

                            <div id="article-14" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 14 – PROPRIÉTÉ INTELLECTUELLE</h2>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">14.1. Droits de SPOVIO</h3>
                                <p className="mt-2">L'ensemble des éléments composant les services SPOVIO est protégé par les règles applicables en matière de propriété intellectuelle.</p>
                                <p className="mt-2">Sont notamment concernés :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>La marque SPOVIO ;</li>
                                    <li>Le produit MySmash ;</li>
                                    <li>Les logos et identités visuelles ;</li>
                                    <li>Les interfaces et éléments graphiques ;</li>
                                    <li>Les logiciels et codes sources ;</li>
                                    <li>Les algorithmes et technologies de traitement vidéo ;</li>
                                    <li>Les modèles d'intelligence artificielle développés ou intégrés ;</li>
                                    <li>Les bases de données ;</li>
                                    <li>Les systèmes Smart Scoreboard ;</li>
                                    <li>Les documentations et contenus techniques ;</li>
                                    <li>Les éléments de conception et d'architecture des services.</li>
                                </ul>
                                <p className="mt-2">Ces éléments appartiennent à SPOVIO ou à leurs titulaires respectifs.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">14.2. Restrictions</h3>
                                <p className="mt-2">Toute reproduction, modification, adaptation, extraction, distribution ou exploitation non autorisée des éléments appartenant à SPOVIO est interdite.</p>
                                <p className="mt-2">Il est notamment interdit de :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Copier ou reproduire le code source de la plateforme ;</li>
                                    <li>Procéder à une ingénierie inverse lorsque celle-ci est interdite ;</li>
                                    <li>Extraire ou reproduire les bases de données sans autorisation ;</li>
                                    <li>Utiliser les marques et signes distinctifs de SPOVIO sans autorisation ;</li>
                                    <li>Commercialiser ou redistribuer les services sans accord préalable.</li>
                                </ul>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">14.3. Licence d'utilisation</h3>
                                <p className="mt-2">L'accès à la plateforme ne confère aucun droit de propriété sur les technologies, logiciels, marques ou autres éléments appartenant à SPOVIO.</p>
                                <p className="mt-2">L'Utilisateur bénéficie uniquement d'un droit personnel, limité, non exclusif et non transférable d'utilisation des services pendant la durée autorisée.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">14.4. Droits des Utilisateurs</h3>
                                <p className="mt-2">Les droits des Utilisateurs sur leurs contenus personnels restent soumis aux dispositions de l'article 8.</p>
                                <p className="mt-2">Aucune disposition du présent article ne transfère à SPOVIO les droits appartenant aux Utilisateurs ou aux tiers.</p>
                            </div>

                            <div id="article-15" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 15 – SUSPENSION ET RÉSILIATION</h2>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">15.1. Résiliation par l'Utilisateur</h3>
                                <p className="mt-2">L'Utilisateur peut demander la résiliation de son compte à tout moment, selon les fonctionnalités disponibles dans son espace personnel ou en adressant une demande à :</p>
                                <p className="mt-2"><a href="mailto:contact@spovio.net" className="text-primary hover:underline">contact@spovio.net</a></p>
                                <p className="mt-2">La suppression d'un compte entraîne la désactivation de l'accès aux fonctionnalités associées, sous réserve des obligations légales de conservation et des engagements contractuels en cours.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">15.2. Suspension par SPOVIO</h3>
                                <p className="mt-2">SPOVIO peut suspendre temporairement l'accès à tout ou partie des services en cas de :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Violation des présentes CGU ;</li>
                                    <li>Utilisation frauduleuse ou abusive ;</li>
                                    <li>Atteinte à la sécurité de la plateforme ;</li>
                                    <li>Accès non autorisé aux contenus ;</li>
                                    <li>Non-paiement des sommes dues ;</li>
                                    <li>Violation des droits de tiers ;</li>
                                    <li>Risque sérieux pour la sécurité des personnes ou des données.</li>
                                </ul>
                                <p className="mt-2">Lorsque les circonstances le permettent, l'Utilisateur est informé de la mesure et de ses motifs.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">15.3. Résiliation par SPOVIO</h3>
                                <p className="mt-2">En cas de violation grave ou répétée des présentes CGU, SPOVIO peut résilier le compte de l'Utilisateur après notification, lorsque cela est approprié.</p>
                                <p className="mt-2">En cas de menace immédiate pour la sécurité ou les droits des personnes, une suspension immédiate peut être appliquée.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">15.4. Conséquences de la résiliation</h3>
                                <p className="mt-2">La résiliation ne supprime pas les obligations financières déjà échues.</p>
                                <p className="mt-2">Les données associées au compte sont traitées conformément à la Politique de confidentialité et aux obligations légales de conservation.</p>
                                <p className="mt-2">La suppression du compte ne garantit pas la suppression immédiate de toutes les copies techniques ou sauvegardes, lorsque leur conservation temporaire est nécessaire pour des raisons techniques ou légales.</p>
                                <p className="mt-2">Les contenus partagés avec d'autres Utilisateurs peuvent rester accessibles selon les droits applicables et les modalités prévues par la Politique de confidentialité.</p>
                            </div>

                            <div id="article-16" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 16 – MODIFICATIONS, FORCE MAJEURE ET DROIT APPLICABLE</h2>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">16.1. Modification des CGU</h3>
                                <p className="mt-2">SPOVIO peut modifier les présentes CGU pour tenir compte :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>De l'évolution de ses services ;</li>
                                    <li>De ses technologies ;</li>
                                    <li>De ses fonctionnalités ;</li>
                                    <li>De son organisation ;</li>
                                    <li>De la réglementation applicable.</li>
                                </ul>
                                <p className="mt-2">La nouvelle version est publiée sur le site officiel.</p>
                                <p className="mt-2">Les modifications substantielles sont portées à la connaissance des Utilisateurs par un moyen approprié.</p>
                                <p className="mt-2">Lorsque la modification nécessite un nouvel accord, SPOVIO sollicite l'acceptation de l'Utilisateur avant de poursuivre le service concerné.</p>
                                <p className="mt-2">La date de mise à jour figure au début du présent document.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">16.2. Force majeure</h3>
                                <p className="mt-2">SPOVIO ne peut être tenue responsable d'un retard ou d'une inexécution résultant d'un événement de force majeure au sens de la législation applicable.</p>
                                <p className="mt-2">Les parties s'efforcent de limiter les conséquences de tels événements et de reprendre l'exécution de leurs obligations dès que possible.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">16.3. Services tiers</h3>
                                <p className="mt-2">Certains services peuvent dépendre de fournisseurs externes pour l'hébergement, le stockage, la diffusion ou le traitement vidéo.</p>
                                <p className="mt-2">Ces services sont soumis à leurs propres conditions techniques et contractuelles, dans la mesure où elles sont applicables.</p>
                                <p className="mt-2">SPOVIO ne saurait être tenue responsable des défaillances exclusivement imputables à ces prestataires, sous réserve de ses propres obligations légales et contractuelles.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">16.4. Droit applicable</h3>
                                <p className="mt-2">Les présentes CGU sont régies par le droit tunisien.</p>
                                <p className="mt-2">Pour les Utilisateurs situés dans d'autres pays, les dispositions impératives de protection des consommateurs et de protection des données applicables dans leur pays de résidence demeurent réservées.</p>
                                <p className="mt-2">Lorsque le traitement de données entre dans le champ d'application du RGPD (Règlement UE 2016/679), SPOVIO respecte les obligations qui lui sont applicables.</p>
                                <p className="mt-2">De même, les dispositions de la loi marocaine n° 09-08 s'appliquent lorsque les conditions de son champ d'application sont réunies.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">16.5. Règlement des litiges</h3>
                                <p className="mt-2">En cas de différend relatif à l'interprétation ou à l'exécution des présentes CGU, les parties s'efforcent de rechercher une solution amiable.</p>
                                <p className="mt-2">À défaut d'accord, le litige est soumis aux juridictions compétentes conformément aux règles de compétence applicables.</p>
                                <p className="mt-2">Les règles impératives de protection des consommateurs prévalent sur toute disposition contraire.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">16.6. Divisibilité</h3>
                                <p className="mt-2">Si une disposition des présentes CGU est déclarée nulle ou inapplicable, les autres dispositions conservent leur effet dans la mesure autorisée par la loi.</p>
                            </div>

                            <div id="article-17" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">ARTICLE 17 – CONTACT ET INFORMATIONS LÉGALES</h2>
                                <p className="mt-2">Pour toute question concernant les présentes Conditions Générales d'Utilisation, les services SPOVIO, les comptes utilisateurs ou les demandes relatives aux données personnelles, les Utilisateurs peuvent contacter la Société.</p>
                                <p className="mt-2">SPOVIO SARL</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Site Web : <a href="https://spovio.net" className="text-primary hover:underline">https://spovio.net</a></li>
                                    <li>E-mail : <a href="mailto:contact@spovio.net" className="text-primary hover:underline">contact@spovio.net</a></li>
                                    <li>Adresse : Novation City, Technopôle de Sousse, Sousse, Tunisie.</li>
                                    <li>Activité : Développement et exploitation de solutions numériques et d'intelligence artificielle dédiées au sport.</li>
                                </ul>
                                <p className="mt-2">Date d'entrée en vigueur : 26 décembre 2026</p>
                                <p className="mt-2">Version : 2.1</p>
                                <p className="mt-2">© 2026 SPOVIO SARL – Tous droits réservés.</p>
                                <p className="mt-2 notranslate" translate="no">PLAY. RECORD. ANALYZE.</p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>
        </Layout>
    );
};

export default TermsPage;

import { Layout } from "@/components/layout/Layout";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

// Politique de confidentialité SPOVIO SARL – MySmash, version 2.0 (26 décembre 2026).
// Source : document Google « POLITIQUE DE CONFIDENTIALITÉ », recopié mot pour mot.
const PrivacyPage = () => {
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
                            Politique de confidentialité
                        </h1>
                        <p className="text-lg text-foreground mb-8">SPOVIO SARL – MySmash</p>

                        <div className="prose prose-invert max-w-none space-y-8 text-muted-foreground">
                            <p>Dernière mise à jour : 26 décembre 2026 · Version 2.0 · <Link to="/privacy/v1" className="text-primary hover:underline">Version 1.0 (archivée)</Link></p>

                            <div className="space-y-4">
                                <p>SPOVIO SARL (ci-après « SPOVIO », « Nous » ou « la Société ») accorde une importance particulière à la protection de la vie privée et des données personnelles des utilisateurs de ses services.</p>
                                <p>La présente Politique de confidentialité explique quelles données personnelles nous collectons, comment nous les utilisons, pourquoi nous les traitons, combien de temps nous les conservons et quels sont les droits dont disposent les personnes concernées.</p>
                                <p>Elle s'applique à l'utilisation du site <a href="https://spovio.net" className="text-primary hover:underline">https://spovio.net</a>, de la plateforme MySmash, de ses applications et des services numériques associés.</p>
                                <p>Elle complète les Conditions Générales d'Utilisation (CGU) de SPOVIO et doit être lue conjointement avec celles-ci.</p>
                            </div>

                            <div id="article-1" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">1. RESPONSABLE DU TRAITEMENT ET CHAMP D'APPLICATION</h2>
                                <p className="mt-2">Le responsable du traitement est :</p>
                                <p className="mt-2">SPOVIO SARL</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Adresse : Novation City, Technopôle de Sousse, Sousse, Tunisie.</li>
                                    <li>Site Web : <a href="https://spovio.net" className="text-primary hover:underline">https://spovio.net</a></li>
                                    <li>Contact : <a href="mailto:contact@spovio.net" className="text-primary hover:underline">contact@spovio.net</a></li>
                                </ul>
                                <p className="mt-2">Selon les traitements réalisés, les clubs partenaires peuvent également agir en qualité de responsables de traitement distincts ou conjoints.</p>
                                <p className="mt-2">Lorsque SPOVIO traite des données personnelles pour le compte d'un club, elle peut intervenir en qualité de sous-traitant, conformément aux accords applicables.</p>
                                <p className="mt-2">La répartition des responsabilités dépend des finalités poursuivies et des moyens effectivement déterminés par chaque partie.</p>
                            </div>

                            <div id="article-2" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">2. DONNÉES PERSONNELLES COLLECTÉES</h2>
                                <p className="mt-2">Dans le cadre de ses services, SPOVIO peut collecter et traiter les catégories de données suivantes :</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">2.1. Données d'identification et de compte</h3>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Nom et prénom ;</li>
                                    <li>Adresse e-mail ;</li>
                                    <li>Numéro de téléphone, lorsqu'il est demandé ;</li>
                                    <li>Date de naissance, lorsqu'elle est nécessaire ;</li>
                                    <li>Photo de profil, lorsqu'elle est fournie ;</li>
                                    <li>Informations relatives au compte et aux préférences utilisateur.</li>
                                </ul>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">2.2. Données vidéo et image</h3>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Images des joueurs captées par les caméras installées sur les terrains partenaires ;</li>
                                    <li>Enregistrements des matchs et sessions sportives ;</li>
                                    <li>Extraits vidéo et highlights générés automatiquement ;</li>
                                    <li>Images et miniatures associées aux contenus.</li>
                                </ul>
                                <p className="mt-2">Ces données peuvent permettre d'identifier directement ou indirectement les personnes apparaissant dans les enregistrements.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">2.3. Données sportives et statistiques</h3>
                                <p className="mt-2">Les systèmes de vision par ordinateur et d'intelligence artificielle de SPOVIO peuvent extraire automatiquement des informations relatives aux matchs, notamment :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Statistiques de jeu ;</li>
                                    <li>Événements sportifs détectés ;</li>
                                    <li>Indicateurs de performance ;</li>
                                    <li>Informations relatives aux échanges ;</li>
                                    <li>Données de score ;</li>
                                    <li>Résultats des analyses vidéo.</li>
                                </ul>
                                <p className="mt-2">Ces données sont produites à partir des enregistrements et des traitements techniques associés.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">2.4. Données techniques et de connexion</h3>
                                <p className="mt-2">Afin d'assurer le fonctionnement et la sécurité des services, SPOVIO peut collecter :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Adresse IP ;</li>
                                    <li>Informations relatives au navigateur et à l'appareil ;</li>
                                    <li>Journaux de connexion ;</li>
                                    <li>Identifiants techniques ;</li>
                                    <li>Informations relatives à l'utilisation de la plateforme ;</li>
                                    <li>Données nécessaires à la détection des incidents techniques et de sécurité.</li>
                                </ul>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">2.5. Données commerciales et de transaction</h3>
                                <p className="mt-2">Lorsque des services payants sont utilisés, SPOVIO peut traiter :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Informations relatives aux abonnements ;</li>
                                    <li>Historique des crédits ;</li>
                                    <li>Historique des transactions ;</li>
                                    <li>Informations nécessaires à la facturation ;</li>
                                    <li>Informations relatives aux paiements.</li>
                                </ul>
                                <p className="mt-2">Les données bancaires complètes ne sont pas collectées par SPOVIO lorsque le paiement est traité directement par un prestataire de paiement externe.</p>
                            </div>

                            <div id="article-3" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">3. FINALITÉS ET BASES JURIDIQUES DES TRAITEMENTS</h2>
                                <p className="mt-2">SPOVIO traite les données personnelles uniquement pour des finalités déterminées et dans les conditions prévues par la réglementation applicable.</p>
                                <p className="mt-2">Les principales finalités sont les suivantes :</p>
                                <div className="overflow-x-auto mt-3"><table className="w-full text-sm border border-border">
                                    <thead><tr><th className="text-left text-foreground font-semibold p-2 border border-border">Finalité</th><th className="text-left text-foreground font-semibold p-2 border border-border">Base juridique envisagée</th></tr></thead>
                                    <tbody>
                                        <tr><td className="p-2 border border-border align-top">Création et gestion des comptes</td><td className="p-2 border border-border align-top">Exécution du contrat ou consentement selon le traitement</td></tr>
                                        <tr><td className="p-2 border border-border align-top">Captation des matchs</td><td className="p-2 border border-border align-top">Consentement ou autre base légalement applicable</td></tr>
                                        <tr><td className="p-2 border border-border align-top">Consultation et partage des vidéos</td><td className="p-2 border border-border align-top">Exécution du service et autorisations applicables</td></tr>
                                        <tr><td className="p-2 border border-border align-top">Génération des highlights</td><td className="p-2 border border-border align-top">Fourniture du service demandé</td></tr>
                                        <tr><td className="p-2 border border-border align-top">Analyse sportive par IA</td><td className="p-2 border border-border align-top">Fourniture du service et base juridique applicable</td></tr>
                                        <tr><td className="p-2 border border-border align-top">Gestion des crédits et abonnements</td><td className="p-2 border border-border align-top">Exécution du contrat</td></tr>
                                        <tr><td className="p-2 border border-border align-top">Sécurité de la plateforme</td><td className="p-2 border border-border align-top">Obligation légale ou intérêt légitime lorsque applicable</td></tr>
                                        <tr><td className="p-2 border border-border align-top">Assistance utilisateur</td><td className="p-2 border border-border align-top">Exécution du contrat ou intérêt légitime lorsque applicable</td></tr>
                                        <tr><td className="p-2 border border-border align-top">Communications marketing</td><td className="p-2 border border-border align-top">Consentement lorsque celui-ci est requis</td></tr>
                                    </tbody>
                                </table></div>
                                <p className="mt-2">Lorsque le consentement constitue la base juridique d'un traitement, il doit être libre, spécifique, éclairé et non équivoque.</p>
                                <p className="mt-2">Le consentement peut être retiré à tout moment, sans remettre en cause la licéité des traitements effectués avant son retrait.</p>
                                <p className="mt-2">Le retrait du consentement peut toutefois empêcher l'accès à certaines fonctionnalités nécessitant le traitement concerné.</p>
                            </div>

                            <div id="article-4" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">4. CAPTATION VIDÉO, IMAGE ET ANALYSE SPORTIVE</h2>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">4.1. Présence de caméras</h3>
                                <p className="mt-2">Les clubs partenaires peuvent être équipés de caméras permettant l'enregistrement des matchs et activités sportives.</p>
                                <p className="mt-2">Les joueurs et visiteurs doivent être informés de la présence de ces dispositifs au moyen d'une signalisation visible et de toute information complémentaire nécessaire.</p>
                                <p className="mt-2">Les installations et traitements sont mis en œuvre sous réserve des formalités, déclarations et autorisations requises par la réglementation applicable.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">4.2. Déclenchement par QR Code</h3>
                                <p className="mt-2">Le QR Code permet notamment de sélectionner un terrain, d'identifier une session sportive et de déclencher un enregistrement lorsque cette fonctionnalité est disponible.</p>
                                <p className="mt-2">Le scan du QR Code par un joueur ne vaut pas consentement automatique de l'ensemble des autres participants.</p>
                                <p className="mt-2">Chaque participant doit recevoir une information appropriée et les autorisations nécessaires doivent être obtenues conformément à la réglementation applicable.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">4.3. Utilisation des vidéos</h3>
                                <p className="mt-2">Les vidéos sont principalement destinées à permettre :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>La consultation personnelle des matchs ;</li>
                                    <li>La génération d'extraits et de highlights ;</li>
                                    <li>L'analyse sportive ;</li>
                                    <li>Le partage avec les personnes autorisées ;</li>
                                    <li>L'accès aux fonctionnalités proposées par MySmash.</li>
                                </ul>
                                <p className="mt-2">Le téléchargement, le partage et la diffusion des vidéos sont soumis aux droits des personnes qui y apparaissent et aux conditions définies par SPOVIO.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">4.4. Diffusion publique</h3>
                                <p className="mt-2">La diffusion publique ou en direct d'un match constitue une finalité distincte de la simple captation destinée à la consultation privée.</p>
                                <p className="mt-2">Elle nécessite les autorisations et bases juridiques appropriées.</p>
                                <p className="mt-2">La participation à un match enregistré ne vaut pas autorisation générale de diffusion publique ou d'utilisation promotionnelle de l'image d'un joueur.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">4.5. Utilisation des données pour l'intelligence artificielle</h3>
                                <p className="mt-2">Les vidéos peuvent être traitées par des systèmes automatisés de vision par ordinateur et d'intelligence artificielle afin de produire des statistiques, des événements sportifs et des indicateurs de performance.</p>
                                <p className="mt-2">Les résultats sont fournis à titre informatif et peuvent comporter des erreurs ou imprécisions.</p>
                                <p className="mt-2">Les données personnelles des joueurs ne sont pas utilisées pour entraîner ou améliorer des modèles d'intelligence artificielle à des fins distinctes de la fourniture du service sans base juridique appropriée et, lorsque nécessaire, sans information et autorisation spécifiques.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">4.6. Absence de reconnaissance faciale</h3>
                                <p className="mt-2">Les services d'analyse sportive de MySmash sont destinés à analyser les mouvements, les événements et les performances sportives.</p>
                                <p className="mt-2">Ils ne sont pas destinés à identifier les personnes par reconnaissance faciale.</p>
                                <p className="mt-2">Toute évolution impliquant un traitement biométrique ou une finalité nouvelle fera l'objet d'une évaluation juridique et des formalités nécessaires avant sa mise en œuvre.</p>
                            </div>

                            <div id="article-5" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">5. DURÉES DE CONSERVATION</h2>
                                <p className="mt-2">SPOVIO conserve les données personnelles uniquement pendant la durée nécessaire aux finalités poursuivies et au respect de ses obligations légales.</p>
                                <p className="mt-2">Les durées de conservation prévues sont les suivantes :</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">5.1. Vidéos des matchs</h3>
                                <p className="mt-2">Les vidéos des matchs sont conservées pendant une durée maximale de trente (30) jours à compter de leur enregistrement, sauf nécessité légale ou autre base juridique valable justifiant une conservation différente.</p>
                                <p className="mt-2">À l'expiration de cette période, les vidéos sont supprimées selon les procédures techniques applicables.</p>
                                <p className="mt-2">Les éléments non identifiants, tels que certaines statistiques anonymisées, peuvent être conservés au-delà de cette période.</p>
                                <p className="mt-2">Les miniatures ou extraits permettant d'identifier une personne restent soumis aux règles de conservation des données personnelles.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">5.2. Données de compte</h3>
                                <p className="mt-2">Les données associées au compte sont conservées pendant la durée d'utilisation du service.</p>
                                <p className="mt-2">En cas de demande de suppression du compte, les données concernées sont bloquées pendant une période de quatre-vingt-dix (90) jours afin de permettre une éventuelle récupération du compte, lorsque cette opération est techniquement et légalement possible.</p>
                                <p className="mt-2">À l'expiration de cette période, les données sont supprimées ou anonymisées, sauf obligation légale de conservation.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">5.3. Données techniques</h3>
                                <p className="mt-2">Les journaux techniques et données de connexion sont conservés pendant une durée proportionnée aux besoins de sécurité, de maintenance et de prévention des incidents.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">5.4. Données de facturation</h3>
                                <p className="mt-2">Les données nécessaires à la facturation et aux obligations comptables ou fiscales sont conservées pendant les durées imposées par la réglementation applicable.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">5.5. Sauvegardes techniques</h3>
                                <p className="mt-2">Certaines copies techniques peuvent subsister temporairement dans les systèmes de sauvegarde après la suppression des données principales.</p>
                                <p className="mt-2">Elles sont protégées et ne sont conservées que pendant la durée nécessaire au fonctionnement et à la sécurité des infrastructures.</p>
                            </div>

                            <div id="article-6" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">6. PARTAGE ET DESTINATAIRES DES DONNÉES</h2>
                                <p className="mt-2">SPOVIO ne vend pas les données personnelles de ses utilisateurs et ne les communique pas à des tiers à des fins commerciales indépendantes sans base juridique appropriée.</p>
                                <p className="mt-2">Les données peuvent être communiquées ou rendues accessibles aux catégories de destinataires suivantes :</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">6.1. Clubs partenaires</h3>
                                <p className="mt-2">Les clubs peuvent accéder aux informations nécessaires à la gestion de leurs terrains, des sessions sportives, des vidéos et des statistiques, dans les limites de leurs habilitations et de leurs responsabilités.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">6.2. Prestataires techniques</h3>
                                <p className="mt-2">SPOVIO peut faire appel à des prestataires spécialisés dans :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>L'hébergement Cloud ;</li>
                                    <li>Le stockage vidéo ;</li>
                                    <li>Le traitement et l'encodage vidéo ;</li>
                                    <li>La diffusion et le streaming ;</li>
                                    <li>L'infrastructure informatique ;</li>
                                    <li>La maintenance et la sécurité.</li>
                                </ul>
                                <p className="mt-2">Ces prestataires interviennent dans le cadre des missions qui leur sont confiées et sont soumis aux obligations contractuelles et légales applicables.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">6.3. Autorités compétentes</h3>
                                <p className="mt-2">Les données peuvent être communiquées aux autorités administratives ou judiciaires lorsque cette communication est requise par la loi ou nécessaire à la défense des droits de SPOVIO.</p>
                                <p className="mt-2">L'accès aux données est limité aux personnes et organismes qui en ont besoin dans le cadre de leurs missions.</p>
                            </div>

                            <div id="article-7" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">7. DROITS DES PERSONNES CONCERNÉES</h2>
                                <p className="mt-2">Conformément à la législation applicable à leur situation, les personnes concernées peuvent disposer des droits suivants :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Droit d'accès : obtenir des informations sur les données personnelles traitées et en demander une copie.</li>
                                    <li>Droit de rectification : demander la correction de données inexactes ou incomplètes.</li>
                                    <li>Droit d'effacement : demander la suppression de données lorsque les conditions légales sont réunies.</li>
                                    <li>Droit d'opposition : s'opposer à certains traitements dans les conditions prévues par la loi.</li>
                                    <li>Droit à la limitation : demander la limitation du traitement lorsque la législation applicable le prévoit.</li>
                                    <li>Droit à la portabilité : recevoir certaines données dans un format structuré et lisible par machine lorsque ce droit est applicable.</li>
                                    <li>Droit de retirer son consentement : retirer à tout moment un consentement précédemment accordé, lorsque le traitement repose sur celui-ci.</li>
                                </ul>
                                <p className="mt-2">Les droits applicables dépendent notamment de la réglementation concernée et de la nature du traitement.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">7.1. Modalités d'exercice</h3>
                                <p className="mt-2">Pour exercer leurs droits, les personnes concernées peuvent adresser une demande à :</p>
                                <p className="mt-2"><a href="mailto:contact@spovio.net" className="text-primary hover:underline">contact@spovio.net</a></p>
                                <p className="mt-2">La demande doit préciser le droit exercé et les informations nécessaires pour identifier le traitement concerné.</p>
                                <p className="mt-2">Une pièce justificative d'identité pourra être demandée uniquement lorsqu'elle est nécessaire pour vérifier raisonnablement l'identité du demandeur.</p>
                                <p className="mt-2">SPOVIO traite les demandes dans les délais prévus par la réglementation applicable.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">7.2. Vidéos contenant plusieurs personnes</h3>
                                <p className="mt-2">Lorsqu'une vidéo contient plusieurs participants, SPOVIO prend en compte les droits de l'ensemble des personnes concernées.</p>
                                <p className="mt-2">Une demande de suppression, de restriction d'accès ou de diffusion peut nécessiter des mesures techniques adaptées afin de préserver les droits des autres participants.</p>
                            </div>

                            <div id="article-8" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">8. PROTECTION DES MINEURS</h2>
                                <p className="mt-2">La création et la gestion autonome d'un compte personnel SPOVIO sont réservées aux personnes âgées de dix-huit (18) ans révolus.</p>
                                <p className="mt-2">Les services peuvent néanmoins être utilisés dans un environnement sportif où des mineurs sont présents, sous réserve du respect des dispositions légales applicables.</p>
                                <p className="mt-2">Conformément à l'article 28 de la loi tunisienne n° 2004-63 du 27 juillet 2004, le traitement des données personnelles concernant un enfant est soumis au consentement de son tuteur et à l'autorisation du juge de la famille, dans les conditions prévues par la loi.</p>
                                <p className="mt-2">En conséquence :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Le simple scan d'un QR Code ne constitue pas une autorisation suffisante pour traiter les données personnelles d'un mineur.</li>
                                    <li>Les autorisations nécessaires doivent être obtenues avant la captation et le traitement concernés.</li>
                                    <li>Les clubs partenaires et SPOVIO doivent respecter leurs obligations respectives.</li>
                                    <li>Les représentants légaux peuvent contacter SPOVIO pour toute demande concernant les données personnelles d'un mineur.</li>
                                </ul>
                                <p className="mt-2">En l'absence des autorisations requises, SPOVIO peut refuser ou désactiver les fonctionnalités impliquant le traitement des données personnelles du mineur.</p>
                            </div>

                            <div id="article-9" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">9. SÉCURITÉ DES DONNÉES</h2>
                                <p className="mt-2">SPOVIO met en œuvre des mesures techniques et organisationnelles appropriées afin de protéger les données personnelles contre la perte, l'altération, la divulgation et l'accès non autorisé.</p>
                                <p className="mt-2">Ces mesures peuvent notamment inclure :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Le chiffrement des communications ;</li>
                                    <li>La restriction des accès aux personnes autorisées ;</li>
                                    <li>La gestion des permissions et des habilitations ;</li>
                                    <li>La sécurisation des infrastructures Cloud ;</li>
                                    <li>La protection des systèmes de stockage ;</li>
                                    <li>Les sauvegardes techniques ;</li>
                                    <li>La surveillance des incidents de sécurité ;</li>
                                    <li>Les procédures de gestion des accès et des incidents.</li>
                                </ul>
                                <p className="mt-2">Les prestataires techniques intervenant pour le compte de SPOVIO sont soumis aux exigences de sécurité et de confidentialité applicables.</p>
                                <p className="mt-2">En cas de violation de données personnelles, SPOVIO met en œuvre les mesures nécessaires pour limiter les conséquences de l'incident et effectuer les notifications requises par la réglementation applicable.</p>
                                <p className="mt-2">Malgré les mesures mises en place, aucun système informatique ne peut garantir une sécurité absolue.</p>
                            </div>

                            <div id="article-10" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">10. TRANSFERTS INTERNATIONAUX DE DONNÉES</h2>
                                <p className="mt-2">Dans le cadre de ses activités, SPOVIO peut faire appel à des prestataires techniques dont les infrastructures ou les équipes sont situées dans des pays différents de celui de l'utilisateur.</p>
                                <p className="mt-2">Certaines données peuvent ainsi être hébergées, stockées ou traitées en dehors du territoire tunisien, notamment dans le cadre des services Cloud et de diffusion vidéo.</p>
                                <p className="mt-2">SPOVIO veille à ce que ces transferts respectent les dispositions légales applicables.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.1. Transferts depuis la Tunisie</h3>
                                <p className="mt-2">Les transferts internationaux de données personnelles sont soumis aux dispositions des articles 50, 51 et 52 de la loi organique tunisienne n° 2004-63 du 27 juillet 2004.</p>
                                <p className="mt-2">Ils sont notamment soumis aux exigences relatives au niveau de protection du pays destinataire et aux autorisations préalables requises auprès de l'INPDP.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.2. Transferts relevant du RGPD</h3>
                                <p className="mt-2">Lorsque le RGPD s'applique, les transferts vers des pays tiers sont encadrés conformément à son chapitre V.</p>
                                <p className="mt-2">Selon les situations, les garanties appropriées peuvent notamment inclure les clauses contractuelles types adoptées par la Commission européenne.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">10.3. Transferts relevant de la législation marocaine</h3>
                                <p className="mt-2">Lorsque la loi marocaine n° 09-08 s'applique, les transferts internationaux sont réalisés dans le respect des conditions prévues par cette législation et des formalités applicables auprès de la CNDP.</p>
                            </div>

                            <div id="article-11" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">11. COOKIES ET TECHNOLOGIES SIMILAIRES</h2>
                                <p className="mt-2">Le site et les interfaces numériques de SPOVIO peuvent utiliser des cookies ou technologies similaires afin d'assurer leur fonctionnement et d'améliorer l'expérience utilisateur.</p>
                                <p className="mt-2">Ces technologies peuvent notamment servir à :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Assurer le fonctionnement technique du site ;</li>
                                    <li>Maintenir certaines préférences utilisateur ;</li>
                                    <li>Sécuriser les sessions ;</li>
                                    <li>Mesurer l'utilisation des services lorsque cela est autorisé.</li>
                                </ul>
                                <p className="mt-2">Lorsque le consentement est requis pour l'utilisation de certains cookies, celui-ci est recueilli préalablement.</p>
                                <p className="mt-2">Les utilisateurs peuvent gérer leurs préférences à partir des paramètres disponibles sur le site ou de leur navigateur.</p>
                                <p className="mt-2">Les cookies strictement nécessaires au fonctionnement du service sont traités conformément aux règles applicables.</p>
                            </div>

                            <div id="article-12" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">12. LOI APPLICABLE ET AUTORITÉS DE CONTRÔLE</h2>
                                <p className="mt-2">La présente Politique de confidentialité est établie en tenant compte des principales réglementations susceptibles de s'appliquer aux activités de SPOVIO.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">12.1. Tunisie</h3>
                                <p className="mt-2">La protection des données personnelles est notamment encadrée par la loi organique n° 2004-63 du 27 juillet 2004.</p>
                                <p className="mt-2">L'autorité compétente est :</p>
                                <p className="mt-2">Instance Nationale de Protection des Données à Caractère Personnel (INPDP)</p>
                                <p className="mt-2">Site : <a href="https://www.inpdp.tn" className="text-primary hover:underline">https://www.inpdp.tn</a></p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">12.2. Union européenne</h3>
                                <p className="mt-2">Lorsque les traitements entrent dans le champ d'application territorial du Règlement général sur la protection des données (RGPD), SPOVIO respecte les obligations applicables du règlement (UE) 2016/679.</p>
                                <p className="mt-2">Les personnes concernées peuvent exercer leurs droits auprès de SPOVIO et, lorsque cela est applicable, introduire une réclamation auprès de l'autorité de contrôle compétente de leur pays.</p>
                                <h3 className="text-lg font-semibold text-foreground mt-6 mb-2">12.3. Maroc</h3>
                                <p className="mt-2">Lorsque les traitements entrent dans le champ d'application de la loi marocaine n° 09-08, SPOVIO respecte les obligations applicables.</p>
                                <p className="mt-2">L'autorité compétente est :</p>
                                <p className="mt-2">Commission Nationale de contrôle de la protection des Données à caractère Personnel (CNDP)</p>
                                <p className="mt-2">Site : <a href="https://www.cndp.ma" className="text-primary hover:underline">https://www.cndp.ma</a></p>
                            </div>

                            <div id="article-13" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">13. MODIFICATIONS DE LA POLITIQUE DE CONFIDENTIALITÉ</h2>
                                <p className="mt-2">SPOVIO peut modifier la présente Politique de confidentialité afin de tenir compte :</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>De l'évolution de ses services ;</li>
                                    <li>De l'évolution de ses technologies ;</li>
                                    <li>De l'ajout de nouvelles fonctionnalités ;</li>
                                    <li>Des évolutions réglementaires ;</li>
                                    <li>Des changements concernant ses prestataires techniques.</li>
                                </ul>
                                <p className="mt-2">Toute version révisée est publiée sur le site officiel avec sa date de mise à jour.</p>
                                <p className="mt-2">Les modifications substantielles sont portées à la connaissance des personnes concernées par un moyen approprié.</p>
                                <p className="mt-2">Lorsque la réglementation l'exige, un nouveau consentement est sollicité avant la mise en œuvre des traitements concernés.</p>
                            </div>

                            <div id="article-14" className="bg-card/50 p-6 rounded-lg border border-border">
                                <h2 className="text-xl font-bold text-foreground mb-4">14. CONTACT</h2>
                                <p className="mt-2">Pour toute question concernant la présente Politique de confidentialité, les traitements de données personnelles ou l'exercice des droits des personnes concernées, vous pouvez contacter SPOVIO :</p>
                                <p className="mt-2">SPOVIO SARL</p>
                                <ul className="list-disc pl-5 mt-2 space-y-1">
                                    <li>Site Web : <a href="https://spovio.net" className="text-primary hover:underline">https://spovio.net</a></li>
                                    <li>E-mail : <a href="mailto:contact@spovio.net" className="text-primary hover:underline">contact@spovio.net</a></li>
                                    <li>Adresse : Novation City, Technopôle de Sousse, Sousse, Tunisie.</li>
                                </ul>
                                <p className="mt-2">Dernière mise à jour : 26 décembre 2026</p>
                                <p className="mt-2">Version : 2.0</p>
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

export default PrivacyPage;

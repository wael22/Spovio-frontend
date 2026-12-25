import { Layout } from "@/components/layout/Layout";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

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
                        <h1 className="font-display text-3xl md:text-5xl font-bold mb-8">
                            Politique de Confidentialité
                        </h1>

                        <div className="prose prose-invert max-w-none space-y-8 text-muted-foreground">
                            <p>Dernière mise à jour : {new Date().toLocaleDateString('fr-FR')} · <Link to="/privacy/v1" className="text-primary hover:underline">Version précédente (1.0)</Link></p>

                            <div className="bg-card/50 p-6 rounded-lg border border-border">
                                <p>
                                    SPOVIO SARL (« SPOVIO ») accorde une grande importance à la protection de vos données personnelles. La présente Politique de Confidentialité explique quelles données nous collectons, pourquoi, pendant combien de temps et quels sont vos droits. Elle fait partie intégrante de nos{" "}
                                    <Link to="/terms" className="text-primary hover:underline">Conditions Générales d'Utilisation</Link>. Le responsable du traitement est SPOVIO SARL, société établie en Tunisie. Pour toute question, vous pouvez nous écrire à{" "}
                                    <a href="mailto:contact@spovio.net" className="text-primary hover:underline">contact@spovio.net</a>.
                                </p>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-foreground mb-2">1. DONNÉES QUE NOUS COLLECTONS</h2>
                                <ul className="list-disc pl-5 space-y-1">
                                    <li><strong>Données de compte et d'identification</strong> : nom, adresse e-mail, numéro de téléphone, date de naissance et, le cas échéant, photo de profil.</li>
                                    <li><strong>Image et vidéo</strong> : l'enregistrement vidéo de vos matchs, capté par les caméras installées sur les terrains des clubs partenaires.</li>
                                    <li><strong>Données de jeu</strong> : les statistiques et analyses extraites automatiquement de ces enregistrements, sans intervention humaine.</li>
                                    <li><strong>Données techniques</strong> : informations de connexion nécessaires au bon fonctionnement et à la sécurité du service.</li>
                                </ul>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-foreground mb-2">2. FINALITÉS ET BASE JURIDIQUE</h2>
                                <p>Nous traitons vos données pour : créer et gérer votre compte, enregistrer et analyser vos matchs, mettre vos vidéos et statistiques à votre disposition, et assurer la sécurité du service. La base juridique est votre <strong>consentement</strong> (notamment lorsque vous scannez le code QR pour activer l'enregistrement) et l'<strong>exécution du contrat</strong> conclu avec votre club de padel ou de tennis.</p>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-foreground mb-2">3. IMAGE, VIDÉO ET CONSENTEMENT</h2>
                                <p>En scannant le code QR, vous consentez à la captation vidéo du match. Comme un match se joue à plusieurs, le <strong>téléchargement d'une vidéo nécessite l'accord de tous les joueurs</strong> y figurant : si l'un d'eux ne consent pas, la vidéo ne pourra pas être téléchargée. Les vidéos sont destinées à un usage personnel ; leur diffusion ou publication publique n'est pas autorisée sans l'accord de tous les participants. Chaque club est responsable d'informer ses joueurs de la présence de caméras.</p>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-foreground mb-2">4. DURÉES DE CONSERVATION</h2>
                                <ul className="list-disc pl-5 space-y-1">
                                    <li><strong>Vidéos des matchs</strong> : conservées sur notre stockage cloud pendant <strong>30 jours</strong>, puis supprimées. Des éléments non identifiants (miniature, statistiques) peuvent être conservés au-delà.</li>
                                    <li><strong>Suppression de compte</strong> : lorsque vous supprimez votre compte, vos données sont conservées, dûment bloquées, pendant <strong>90 jours</strong> afin de permettre une éventuelle récupération, puis effacées — sauf obligation légale de conservation.</li>
                                </ul>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-foreground mb-2">5. PARTAGE DES DONNÉES</h2>
                                <p>Nous ne vendons pas vos données et ne les cédons pas à des tiers à des fins commerciales. Elles peuvent être traitées par des prestataires techniques (hébergement, diffusion vidéo) agissant pour notre compte et liés par des engagements de confidentialité, ainsi que par votre club dans la mesure nécessaire à la gestion des matchs et des statistiques.</p>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-foreground mb-2">6. VOS DROITS</h2>
                                <p>Conformément à la réglementation applicable, vous disposez des droits d'<strong>accès</strong>, de <strong>rectification</strong>, d'<strong>effacement</strong>, de <strong>limitation</strong>, d'<strong>opposition</strong> et de <strong>portabilité</strong> de vos données, ainsi que du droit de <strong>retirer votre consentement</strong> à tout moment. Pour exercer ces droits, écrivez-nous à{" "}
                                    <a href="mailto:contact@spovio.net" className="text-primary hover:underline">contact@spovio.net</a>. Une pièce justificative d'identité pourra vous être demandée.</p>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-foreground mb-2">7. ÂGE MINIMUM</h2>
                                <p>Le service est strictement réservé aux personnes âgées de 18 ans ou plus. En créant un compte, vous déclarez avoir au moins 18 ans. Nous ne traitons pas sciemment les données de personnes mineures ; si nous constatons qu'un compte a été créé par une personne de moins de 18 ans, il sera supprimé.</p>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-foreground mb-2">8. SÉCURITÉ</h2>
                                <p>Nous mettons en œuvre des mesures techniques et organisationnelles appropriées (connexions chiffrées, accès restreints, sauvegardes sécurisées) pour protéger vos données contre la perte, l'altération ou l'accès non autorisé.</p>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-foreground mb-2">9. LOI APPLICABLE ET AUTORITÉS DE CONTRÔLE</h2>
                                <p>Nous traitons vos données conformément : à la loi tunisienne n° 2004-63 du 27 juillet 2004 (autorité : Instance Nationale de Protection des Données Personnelles, INPDP) ; au Règlement Général sur la Protection des Données (RGPD, Règlement (UE) 2016/679) pour les Utilisateurs situés dans l'Union européenne ; et à la loi marocaine n° 09-08 (autorité : Commission Nationale de contrôle de la protection des Données à caractère Personnel, CNDP) pour les Utilisateurs situés au Maroc. Vous pouvez introduire une réclamation auprès de l'autorité de contrôle de votre pays de résidence.</p>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-foreground mb-2">10. TRANSFERTS INTERNATIONAUX DE DONNÉES</h2>
                                <p>Vos données peuvent être hébergées ou traitées par nos prestataires techniques dans des pays situés hors de votre pays de résidence. Lorsque de tels transferts ont lieu, notamment depuis l'Union européenne, nous mettons en place les garanties appropriées prévues par la réglementation applicable (telles que les clauses contractuelles types).</p>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-foreground mb-2">11. MODIFICATIONS</h2>
                                <p>Nous pouvons mettre à jour la présente Politique de Confidentialité. Toute version révisée prend effet dès sa publication sur le Site Web.</p>
                            </div>

                            <div>
                                <h2 className="text-xl font-bold text-foreground mb-2">12. CONTACT</h2>
                                <p>Pour toute demande concernant vos données personnelles :{" "}
                                    <a href="mailto:contact@spovio.net" className="text-primary hover:underline">contact@spovio.net</a>.</p>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>
        </Layout>
    );
};

export default PrivacyPage;
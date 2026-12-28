import type { Metadata } from "next";
import { CONTACT_EMAIL } from "@/lib/contact";

export const metadata: Metadata = {
    title: "Données personnelles",
    description: "Ce que Conex fait des infos de ta demande d'adhésion, combien de temps, et tes droits.",
};

/**
 * The privacy page required by the GDPR, in plain words.
 * Every statement comes from the association's data protection notes (securite-rgpd.md):
 * a new field, service or retention period changes both.
 */
export default function PrivacyPage() {
    return (
        <main id="main-content">
            <header className="band page-header">
                <div className="grid">
                    <h1 className="t-title">Données personnelles</h1>
                    <p className="t-intro">
                        Nous ne demandons que ce qui nous sert à étudier ta demande d&apos;adhésion. Voici ce que nous
                        en faisons.
                    </p>
                </div>
            </header>

            <section className="band">
                <div className="grid">
                    <div className="prose legal t-body">
                        <h2 className="t-subtitle">Qui est responsable</h2>
                        <p>
                            Conex, association loi 1901, représentée par son président, Daniel Berté. Pour toute
                            question&nbsp;: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                        </p>

                        <h2 className="t-subtitle">Ce que nous te demandons, et pourquoi</h2>
                        <ul>
                            <li>
                                <strong>Ton prénom, ton nom, ton e-mail et ta ville</strong>&nbsp;: pour étudier ta
                                demande et te répondre.
                            </li>
                            <li>
                                <strong>Ta date de naissance</strong>&nbsp;: pour savoir si tu es mineur·e, et pour
                                adapter nos activités à l&apos;âge de nos membres.
                            </li>
                            <li>
                                <strong>Ton profil, le statut que tu demandes et ce que tu nous dis de
                                toi</strong>&nbsp;: pour savoir comment tu veux participer.
                            </li>
                            <li>
                                <strong>Le reste est facultatif</strong>&nbsp;: téléphone, réseaux, nom d&apos;artiste,
                                domaine, lien vers ton travail, coups de main, disponibilités, motivation, et comment tu
                                nous as connus.
                            </li>
                            <li>
                                <strong>L&apos;e-mail d&apos;un parent</strong>&nbsp;: seulement si tu as moins de
                                18&nbsp;ans et que tu acceptes d&apos;apparaître sur nos photos et vidéos, pour lui
                                envoyer le document à signer.
                            </li>
                        </ul>
                        <p>
                            Sans les infos obligatoires (marquées d&apos;un *), nous ne pouvons pas étudier ta demande.
                            Nous les utilisons parce que tu nous demandes d&apos;adhérer. Pour le droit à l&apos;image,
                            c&apos;est ton accord qui compte&nbsp;: tu peux le retirer quand tu veux, et ton adhésion
                            n&apos;en dépend pas.
                        </p>

                        <h2 className="t-subtitle">Combien de temps nous les gardons</h2>
                        <ul>
                            <li><strong>Tu deviens membre</strong>&nbsp;: tant que tu l&apos;es, puis 3 ans.</li>
                            <li><strong>Ta demande est refusée</strong>&nbsp;: 1 mois après notre réponse.</li>
                            <li>
                                <strong>L&apos;e-mail d&apos;un parent</strong>&nbsp;: 1 mois, si le document ne nous
                                revient pas signé.
                            </li>
                        </ul>

                        <h2 className="t-subtitle">Qui y a accès</h2>
                        <p>
                            Seuls les fondateurs de Conex. Nous ne vendons et ne donnons tes infos à personne. Quatre
                            services techniques les font circuler ou les stockent pour nous&nbsp;:
                        </p>
                        <ul>
                            <li><strong>Supabase</strong> stocke les demandes, sur un serveur à Paris.</li>
                            <li>
                                <strong>Resend</strong> nous prévient par e-mail de chaque nouvelle demande, avec
                                quelques infos comme ton nom et ta ville.
                            </li>
                            <li>
                                <strong>Google</strong> reçoit cet e-mail (Gmail) et garde une copie de sauvegarde des
                                demandes, remplacée chaque mois (Drive), que seuls les fondateurs peuvent ouvrir.
                            </li>
                            <li>
                                <strong>Cloudflare</strong> héberge le site et vérifie que le formulaire n&apos;est pas
                                rempli par un robot. Il utilise pour ça ton adresse IP et des infos techniques sur ton
                                navigateur.
                            </li>
                        </ul>
                        <p>
                            Ce sont des entreprises américaines&nbsp;: certaines infos peuvent être traitées aux
                            États-Unis, dans le cadre prévu par la loi européenne.
                        </p>

                        <h2 className="t-subtitle">Tes droits</h2>
                        <p>
                            Tu peux consulter tes infos, les corriger, les récupérer, les faire supprimer, ou t&apos;opposer
                            à leur utilisation. Écris-nous à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                            &nbsp;: nous te répondons en un mois maximum. Si notre réponse ne te convient pas, tu peux
                            t&apos;adresser à la CNIL, sur <a href="https://www.cnil.fr/fr/plaintes">cnil.fr</a>.
                        </p>

                        <h2 className="t-subtitle">Et les cookies&nbsp;?</h2>
                        <p>Ce site n&apos;en utilise pas pour te suivre ni pour la pub.</p>
                    </div>
                </div>
            </section>
        </main>
    );
}

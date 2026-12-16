import type { Metadata } from "next";
import MembershipForm from "@/components/membership/MembershipForm";

export const metadata: Metadata = {
    title: "Adhérer",
    description: "L'adhésion à Conex est gratuite et ouverte à toutes et tous, artistes ou non.",
};

const MEMBERSHIP_TYPES = [
    {
        title: "Membre Conex",
        text: "Tu veux faire partie du réseau ? Tu recevras nos actus et nos invitations aux événements, et tu pourras participer aux ateliers et aux rencontres. Selon ton profil, nous te proposerons aussi de jouer, d'exposer ou d'intervenir.",
    },
    {
        title: "Membre actif",
        text: "Tu souhaites tous les avantages d'un membre Conex, et t'impliquer en plus dans le développement de l'association ? Selon tes envies et ton temps, tu donneras un coup de main sur les projets, l'organisation des événements, la com ou la technique. Tu pourras aussi nous proposer tes idées de projets.",
    },
] as const;

const REASONS = [
    { title: "Créer", text: "Monte des projets avec des artistes d'autres disciplines." },
    { title: "Participer", text: "Joue, expose, interviens lors de nos événements et ateliers." },
    { title: "Aider", text: "Donne un coup de main : orga, com, technique, logistique." },
    { title: "Suivre", text: "Sois au courant de tout en premier et soutiens le réseau." },
] as const;

const STEPS = [
    "Tu remplis le formulaire.",
    "Nous étudions ta demande, et nous te répondons en deux mois maximum.",
    "Nous te recontactons pour confirmer ton adhésion.",
] as const;

/** The membership page: the two kinds of members, why and how to join, then the form (inactive in v0). */
export default function MembershipPage() {
    return (
        <main id="main-content">
            <header className="band page-header">
                <div className="grid">
                    <div className="script">Here to connect.</div>
                    <h1 className="t-title">Adhérer<br />à Conex</h1>
                    <p className="t-intro">
                        Ouvert à toutes et tous, artistes ou non. Tu peux créer, participer, aider, ou simplement
                        suivre et soutenir ce que nous faisons.
                    </p>
                    <p className="t-label key-facts">Gratuit · tous niveaux · toutes disciplines</p>
                </div>
            </header>

            <section className="band membership-types">
                <div className="grid">
                    <h2 className="t-title">Deux façons<br />d&apos;être membre</h2>
                    <p className="t-intro">L&apos;adhésion est gratuite, et nous étudions chaque demande avec soin.</p>
                    <div className="row cols-2">
                        {MEMBERSHIP_TYPES.map((type) => (
                            <div key={type.title} className="card">
                                <h3 className="t-subtitle">{type.title}</h3>
                                <p className="t-intro">{type.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="band split">
                <div className="grid">
                    <div className="split-intro">
                        <h2 className="t-title">Pourquoi<br />rejoindre</h2>
                        <ul className="list">
                            {REASONS.map((reason) => (
                                <li key={reason.title}>
                                    <h3 className="t-subtitle">{reason.title}</h3>
                                    <p className="t-body">{reason.text}</p>
                                </li>
                            ))}
                        </ul>
                        <h3 className="t-subtitle steps-title">Comment ça se passe</h3>
                        <ol className="steps">
                            {STEPS.map((step, index) => (
                                <li key={step}>
                                    <span className="t-label">Étape {index + 1}</span>
                                    <p className="t-body">{step}</p>
                                </li>
                            ))}
                        </ol>
                    </div>

                    <MembershipForm />
                </div>
            </section>
        </main>
    );
}

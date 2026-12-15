import Link from "next/link";
import JoinSection from "@/components/JoinSection";
import { ROUTES } from "@/lib/routes";

const ACTIVITIES = [
    {
        title: "Événements",
        text: "Concerts, scènes ouvertes, talk-shows\u00a0: des moments où artistes et publics se rencontrent.",
    },
    {
        title: "Ateliers",
        text: "Musique, danse, théâtre, podcast, peinture… Des ateliers que nous proposons pour pratiquer, découvrir et transmettre.",
    },
    {
        title: "Projets collectifs",
        text: "Des projets montés ensemble, entre artistes, habitants et structures du territoire.",
    },
] as const;

/** The home page. No metadata: the layout's default title applies. */
export default function HomePage() {
    return (
        <main id="main-content">
            <header className="band with-panel hero">
                <img className="panel" src="/img/rappeur.jpg"
                    alt="Un artiste rappe au micro pendant un événement Conex"
                    width={554} height={660} fetchPriority="high" />
                <div className="grid">
                    <div className="script">Here to connect.</div>
                    <h1 className="t-display">
                        <span className="line"><span>Art</span></span>
                        <span className="line"><span>connects</span></span>
                        <span className="line"><span>people</span></span>
                    </h1>
                    <p className="t-intro">
                        Un réseau d&apos;artistes qui se rencontrent, créent ensemble et partagent la scène.
                        Musique, danse, arts visuels&nbsp;: tout le monde a sa place.
                    </p>
                    <p className="t-body">
                        Conex est une association culturelle lilloise qui fait se rencontrer les artistes,
                        les disciplines et les publics. À travers des événements, des ateliers et des projets
                        collectifs, nous créons des espaces de rencontre, de création et de partage.
                    </p>
                    <div className="cta">
                        <Link href={ROUTES.membership} className="btn">
                            Rejoindre Conex <span className="arrow" aria-hidden="true">→</span>
                        </Link>
                        <small className="t-note">Adhésion gratuite · ouverte à toutes et tous</small>
                    </div>
                </div>
            </header>

            <section className="band light manifesto">
                <div className="grid">
                    <h2 className="t-title">Pas de vitrine.<br />Juste des gens,<br />des voix, du feu.</h2>
                    <p className="t-intro">Née à Lille dans un studio partagé, portée par six artistes indépendants.</p>
                    <Link href={ROUTES.about} className="arrow-link">
                        Notre histoire <span className="arrow" aria-hidden="true">→</span>
                    </Link>
                </div>
            </section>

            <section className="band activities">
                <div className="grid">
                    <h2 className="t-title">Ce que<br />nous faisons</h2>
                    <div className="row cols-3">
                        {ACTIVITIES.map((activity) => (
                            <div key={activity.title} className="item">
                                <h3 className="t-subtitle">{activity.title}</h3>
                                <p className="t-body">{activity.text}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <JoinSection />
        </main>
    );
}

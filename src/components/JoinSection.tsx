import Link from "next/link";
import { ROUTES } from "@/lib/routes";

/**
 * The "Et toi, tu viens ?" call to join, with the crowd photo.
 * Closes the home page and the about page.
 */
export default function JoinSection() {
    return (
        <section className="band with-panel join">
            <img className="panel" src="/img/foule.jpg" alt="Le public d'un événement Conex"
                width={554} height={660} loading="lazy" />
            <div className="grid">
                <h2 className="t-title">Et toi,<br />tu viens&nbsp;?</h2>
                <p className="t-intro">
                    Artiste, créatif, bénévole ou simplement curieux&nbsp;? Il y a une place pour toi dans le réseau&nbsp;:
                    viens créer, participer aux rencontres ou donner un coup de main, à ton rythme.
                </p>
                <div className="cta">
                    <Link href={ROUTES.membership} className="btn">
                        Adhérer à Conex <span className="arrow" aria-hidden="true">→</span>
                    </Link>
                    <small className="t-note">Adhésion gratuite · ouverte à toutes et tous</small>
                </div>
            </div>
        </section>
    );
}

import type { Metadata } from "next";
import { CONTACT_EMAIL } from "@/lib/contact";

export const metadata: Metadata = {
    title: "Mentions légales",
    description: "Qui édite et qui héberge le site de Conex, association loi 1901 à Lille.",
};

/** The legal notice, required by law (article 1-1 of the "LCEN" of 21 June 2004). */
export default function LegalNoticePage() {
    return (
        <main id="main-content">
            <header className="band page-header">
                <div className="grid">
                    <h1 className="t-title">Mentions légales</h1>
                    <p className="t-intro">Qui est derrière ce site, et comment nous joindre.</p>
                </div>
            </header>

            <section className="band">
                <div className="grid">
                    <div className="prose legal t-body">
                        <h2 className="t-subtitle">Qui édite ce site</h2>
                        {/* The law also asks for a phone number: to add once the board has chosen one. */}
                        <ul>
                            <li>Conex, association loi 1901</li>
                            <li>RNA&nbsp;: W595045847</li>
                            <li>SIRET&nbsp;: 993&nbsp;400&nbsp;621&nbsp;00013</li>
                            <li>Siège&nbsp;: 52 rue Barthélémy Delespaul, 59000 Lille</li>
                            <li>E-mail&nbsp;: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></li>
                            <li>Directeur de la publication&nbsp;: Daniel Berté, président</li>
                        </ul>

                        <h2 className="t-subtitle">Qui héberge ce site</h2>
                        <ul>
                            <li>Cloudflare, Inc.</li>
                            <li>101 Townsend St., San Francisco, CA 94107, États-Unis</li>
                            <li>Téléphone&nbsp;: <a href="tel:+16503198930">+1 650 319 8930</a></li>
                        </ul>

                        <h2 className="t-subtitle">Textes, photos et logo</h2>
                        <p>
                            Ils appartiennent à Conex ou à leurs auteurs. Tu veux en réutiliser un, ou tu apparais sur
                            une photo et tu veux qu&apos;on la retire&nbsp;? Écris-nous.
                        </p>
                    </div>
                </div>
            </section>
        </main>
    );
}

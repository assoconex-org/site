import Link from "next/link";
import { CONTACT_EMAIL } from "@/lib/contact";
import { ROUTES } from "@/lib/routes";

const SOCIAL_LINKS = [
    { label: "Instagram · @conex.events", href: "https://www.instagram.com/conex.events/" },
    { label: "Instagram · @conex.culture", href: "https://www.instagram.com/conex.culture/" },
    { label: "TikTok · @conex.event", href: "https://www.tiktok.com/@conex.event" },
] as const;

/**
 * The footer on every page: brand, contact, social accounts, site links, legal line.
 * Server component, rendered once in layout.tsx.
 */
export default function SiteFooter() {
    return (
        <footer className="footer">
            <div className="grid">
                <div className="footer-brand">
                    <span className="wordmark">
                        <span className="co">co</span>nex
                    </span>
                    <span className="script">Here to connect.</span>
                </div>

                <div className="footer-col">
                    <h2 className="t-label">Contact</h2>
                    <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                    <span>Lille</span>
                </div>

                <div className="footer-col">
                    <h2 className="t-label">Réseaux</h2>
                    {SOCIAL_LINKS.map((social) => (
                        <a key={social.href} href={social.href}>
                            {social.label}
                        </a>
                    ))}
                </div>

                <div className="footer-col">
                    <h2 className="t-label">L&apos;association</h2>
                    <Link href={ROUTES.about}>Qui sommes-nous&nbsp;?</Link>
                    <Link href={ROUTES.membership}>Adhérer</Link>
                </div>

                <div className="footer-legal t-note">
                    <span>Conex · association loi 1901</span>
                    <span className="footer-legal-links">
                        <Link href={ROUTES.legal}>Mentions légales</Link>
                        <Link href={ROUTES.privacy}>Données personnelles</Link>
                    </span>
                </div>
            </div>
        </footer>
    );
}

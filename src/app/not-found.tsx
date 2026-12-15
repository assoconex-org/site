import type { Metadata } from "next";
import Link from "next/link";
import { ROUTES } from "@/lib/routes";

export const metadata: Metadata = {
    title: "Page introuvable",
};

/** Shown for any unknown address. The top bar and footer come from the layout. */
export default function NotFound() {
    return (
        <main id="main-content">
            <header className="band page-header">
                <div className="grid">
                    <div className="script">Here to connect.</div>
                    <h1 className="t-title">Page introuvable</h1>
                    <p className="t-intro">Cette page n&apos;existe pas, ou plus.</p>
                    <div className="cta">
                        <Link href={ROUTES.home} className="btn">
                            Retour à l&apos;accueil <span className="arrow" aria-hidden="true">→</span>
                        </Link>
                    </div>
                </div>
            </header>
        </main>
    );
}

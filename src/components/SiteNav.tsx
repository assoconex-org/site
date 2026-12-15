import Link from "next/link";
import { ROUTES } from "@/lib/routes";
import NavLinks from "./NavLinks";

/**
 * The sticky top bar: the CO logo (back to the home page) and the two links.
 * Server component: rendered once in layout.tsx, so it is on every page.
 */
export default function SiteNav() {
    return (
        <nav className="nav" aria-label="Navigation principale">
            <Link href={ROUTES.home} className="nav-logo" aria-label="Conex, accueil">
                <img src="/img/logo-co.png" alt="" width={240} height={144} />
            </Link>
            <NavLinks />
        </nav>
    );
}

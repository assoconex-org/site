"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { NAV_ITEMS, ROUTES } from "@/lib/routes";

const MOBILE_MENU_ID = "mobile-menu";

/**
 * The right side of the top bar.
 * - From 600 px: the "Qui sommes-nous ?" link and the "Adhérer" button.
 * - Under 600 px: "Adhérer" stays, and a ☰ button opens the full list of pages (NAV_ITEMS).
 * Which elements show at which width is decided in globals.css.
 * Client component: it reads the current URL and remembers whether the menu is open.
 */
export default function NavLinks() {
    const pathname = usePathname();
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const toggleRef = useRef<HTMLButtonElement>(null);

    // Close the menu when the page changes, whatever link was used (menu, logo, footer).
    // State adjusted during render, as the React docs recommend, rather than in an effect.
    const [lastPathname, setLastPathname] = useState(pathname);
    if (pathname !== lastPathname) {
        setLastPathname(pathname);
        setIsMenuOpen(false);
    }

    // While the menu is open, Escape closes it and gives the focus back to the ☰ button.
    useEffect(() => {
        if (!isMenuOpen) {
            return;
        }
        function handleKeyDown(event: KeyboardEvent) {
            if (event.key === "Escape") {
                setIsMenuOpen(false);
                toggleRef.current?.focus();
            }
        }
        document.addEventListener("keydown", handleKeyDown);
        return () => document.removeEventListener("keydown", handleKeyDown);
    }, [isMenuOpen]);

    const isAboutOpen = pathname === ROUTES.about;
    const isMembershipOpen = pathname === ROUTES.membership;

    return (
        <div className="nav-links">
            <Link href={ROUTES.about} className={isAboutOpen ? "nav-link active" : "nav-link"}
                aria-current={isAboutOpen ? "page" : undefined}>
                Qui sommes-nous&nbsp;?
            </Link>
            <Link href={ROUTES.membership} className="btn btn-small"
                aria-current={isMembershipOpen ? "page" : undefined}>
                Adhérer
            </Link>

            <button ref={toggleRef} type="button" className="menu-toggle"
                aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
                aria-expanded={isMenuOpen}
                aria-controls={MOBILE_MENU_ID}
                onClick={() => setIsMenuOpen(!isMenuOpen)}>
                {isMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>

            <div id={MOBILE_MENU_ID} className="mobile-menu" hidden={!isMenuOpen}>
                <ul>
                    {NAV_ITEMS.map((item) => (
                        <li key={item.href}>
                            <Link href={item.href} className="mobile-menu-link"
                                aria-current={pathname === item.href ? "page" : undefined}
                                onClick={() => setIsMenuOpen(false)}>
                                {item.label}
                            </Link>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}

/** Three lines (☰). Decorative: the button's aria-label says what it does. */
function MenuIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" strokeWidth="1.5" />
        </svg>
    );
}

/** A cross (✕), shown while the menu is open. */
function CloseIcon() {
    return (
        <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 5l14 14M19 5L5 19" stroke="currentColor" strokeWidth="1.5" />
        </svg>
    );
}

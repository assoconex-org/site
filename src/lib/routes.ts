/** The official address. Written in the shared links and the sitemap, wherever the site runs. */
export const SITE_URL = "https://assoconex.fr";

/**
 * The site's page addresses, written once.
 * Every link uses these constants: renaming a page is a one-line change.
 */
export const ROUTES = {
    home: "/",
    about: "/qui-sommes-nous",
    membership: "/adherer",
    legal: "/mentions-legales",
    privacy: "/donnees-personnelles",
} as const;

/** One entry of the mobile menu: the text shown and the page it opens. */
export type NavItem = {
    label: string;
    href: string;
};

/**
 * The pages listed in the mobile menu, in display order.
 * New pages (v1.1: Nos actions, Partenaires) are added here and nowhere else.
 */
export const NAV_ITEMS: readonly NavItem[] = [
    { label: "Accueil", href: ROUTES.home },
    { label: "Qui sommes-nous\u00a0?", href: ROUTES.about },
    { label: "Adhérer", href: ROUTES.membership },
];

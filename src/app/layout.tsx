import type { Metadata } from "next";
import { Inter_Tight, Outfit, Pinyon_Script } from "next/font/google";
import SiteFooter from "@/components/SiteFooter";
import SiteNav from "@/components/SiteNav";
import "./globals.css";

// Fonts are downloaded at build time and served by the site (no request to Google).
// Each one exposes a CSS variable, used by --f-title, --f-body and --f-script in globals.css.
const titleFont = Inter_Tight({ weight: "800", subsets: ["latin"], variable: "--font-inter-tight" });
const bodyFont = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const scriptFont = Pinyon_Script({ weight: "400", subsets: ["latin"], variable: "--font-pinyon" });

export const metadata: Metadata = {
    title: { template: "%s · Conex", default: "Conex · Here to connect." },
    description:
        "Conex est une association culturelle lilloise qui fait se rencontrer les artistes, les disciplines et les publics.",
    // v0 is on a preview URL: remove at the v1 launch on assoconex.fr
    robots: { index: false, follow: false },
};

/**
 * The frame shared by every page: fonts, language, top bar.
 * `children` is the page being displayed.
 */
export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="fr"
            data-scroll-behavior="smooth"
            className={`${titleFont.variable} ${bodyFont.variable} ${scriptFont.variable}`}
        >
            <body>
                <a href="#main-content" className="skip-link">Aller au contenu</a>
                <SiteNav />
                {children}
                <SiteFooter />
            </body>
        </html>
    );
}

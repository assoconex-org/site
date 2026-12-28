import type { MetadataRoute } from "next";
import { ROUTES, SITE_URL } from "@/lib/routes";

/** /sitemap.xml: every page of the site, for search engines. */
export default function sitemap(): MetadataRoute.Sitemap {
    return Object.values(ROUTES).map((path) => ({
        url: path === ROUTES.home ? SITE_URL : `${SITE_URL}${path}`,
    }));
}

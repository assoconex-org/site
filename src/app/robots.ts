import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/routes";

/** /robots.txt. The other addresses of the site are kept out of search results by next.config.ts. */
export default function robots(): MetadataRoute.Robots {
    return {
        rules: { userAgent: "*", allow: "/" },
        sitemap: `${SITE_URL}/sitemap.xml`,
    };
}

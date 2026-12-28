import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

const isDevelopment = process.env.NODE_ENV === "development";

// The only sources a page may use: the site itself, and Cloudflare's anti-robot check.
// 'unsafe-inline' is there for the scripts that Next.js writes in each page: allowing them one by one
// would mean building the pages again on every visit, while they are static (see DECISIONS.md).
const CONTENT_SECURITY_POLICY = [
    "default-src 'self'",
    // React needs eval in development only
    `script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com${isDevelopment ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "frame-src https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
].join("; ");

// Security headers for the pages (served by the Worker).
// Files in public/ and _next/static skip the Worker: they get theirs from public/_headers.
const SECURITY_HEADERS = [
    { key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
    async headers() {
        return [
            { source: "/:path*", headers: SECURITY_HEADERS },
            {
                // The test address and the previews must not show up in search results.
                source: "/:path*",
                missing: [{ type: "host", value: "assoconex.fr" }],
                headers: [{ key: "X-Robots-Tag", value: "noindex" }],
            },
        ];
    },
};

export default nextConfig;

// Lets `next dev` use the Cloudflare bindings (.dev.vars, rate limit).
initOpenNextCloudflareForDev();

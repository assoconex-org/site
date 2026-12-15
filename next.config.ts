import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

// Basic security headers for the pages (served by the Worker).
// Files in public/ and _next/static skip the Worker: they get the same headers from public/_headers.
// The Content-Security-Policy comes in v1, with Turnstile.
const SECURITY_HEADERS = [
    { key: "X-Frame-Options", value: "DENY" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
    async headers() {
        return [{ source: "/:path*", headers: SECURITY_HEADERS }];
    },
};

export default nextConfig;

// Lets `next dev` use Cloudflare bindings (needed from v1 on: database, secrets).
initOpenNextCloudflareForDev();

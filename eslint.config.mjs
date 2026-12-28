import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
    ...nextVitals,
    ...nextTs,
    {
        rules: {
            // The mockup photos are already small (under 70 KB each) and next/image would need
            // Cloudflare's image service to resize them. To revisit when the HD photos arrive (see DECISIONS.md).
            "@next/next/no-img-element": "off",
        },
    },
    // Override default ignores of eslint-config-next.
    globalIgnores([
        // Default ignores of eslint-config-next:
        ".next/**",
        "out/**",
        "build/**",
        "next-env.d.ts",
        // Cloudflare build output and generated types
        ".open-next/**",
        ".wrangler/**",
        // Left by the browser tests
        "test-results/**",
        "playwright-report/**",
        "cloudflare-env.d.ts",
        // Generated from the database (npm run db:types)
        "src/lib/data/database.types.ts",
    ]),
]);

export default eslintConfig;

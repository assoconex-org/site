import { defineConfig, devices } from "@playwright/test";

// End-to-end tests: a real browser fills in the form on the local site.
// E2E_BASE_URL tries another address instead, such as the Cloudflare build (`npm run preview`, port 8787).
// Needs the local database (`npx supabase start`) and .dev.vars (see .dev.vars.example).
const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
    testDir: "./e2e",
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [["list"], ["github"]] : "list",
    use: {
        baseURL,
        locale: "fr-FR",
        trace: "retain-on-failure",
    },
    projects: [
        { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
        { name: "phone", use: { ...devices["iPhone 15"] } },
    ],
    webServer: process.env.E2E_BASE_URL ? undefined : {
        command: "npm run dev",
        url: baseURL,
        reuseExistingServer: !process.env.CI,
    },
});

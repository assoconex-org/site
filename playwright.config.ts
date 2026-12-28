import { defineConfig, devices } from "@playwright/test";

// End-to-end tests: a real browser fills in the form on the local site.
// Needs the local database (`npx supabase start`) and .dev.vars (see .dev.vars.example).
export default defineConfig({
    testDir: "./e2e",
    forbidOnly: Boolean(process.env.CI),
    retries: process.env.CI ? 1 : 0,
    reporter: process.env.CI ? [["list"], ["github"]] : "list",
    use: {
        baseURL: "http://localhost:3000",
        locale: "fr-FR",
        trace: "retain-on-failure",
    },
    projects: [
        { name: "desktop", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
        { name: "phone", use: { ...devices["iPhone 15"] } },
    ],
    webServer: {
        command: "npm run dev",
        url: "http://localhost:3000",
        reuseExistingServer: !process.env.CI,
    },
});

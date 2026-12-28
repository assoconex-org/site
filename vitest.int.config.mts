import { execFileSync } from "node:child_process";
import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

// Integration tests: our code against the real local Supabase (`npx supabase start` first).
// The address and the keys come from the local stack, never from a file or a variable:
// these tests cannot reach the online databases by mistake.
function readLocalSupabase(): { API_URL: string; SECRET_KEY: string; PUBLISHABLE_KEY: string } {
    try {
        return JSON.parse(
            execFileSync("npx", ["supabase", "status", "-o", "json"], {
                encoding: "utf8",
                stdio: ["ignore", "pipe", "ignore"],
            }),
        );
    } catch {
        throw new Error("The local database is not running: open Docker, then run `npx supabase start`.");
    }
}

const local = readLocalSupabase();

export default defineConfig({
    plugins: [tsconfigPaths()],
    test: {
        include: ["src/**/*.int.test.ts"],
        env: {
            SUPABASE_URL: local.API_URL,
            SUPABASE_SECRET_KEY: local.SECRET_KEY,
            SUPABASE_PUBLISHABLE_KEY: local.PUBLISHABLE_KEY,
        },
    },
});

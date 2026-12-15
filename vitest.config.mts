import tsconfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

// Unit tests of the site's rules (no browser needed: Node environment, Vitest's default).
// tsconfigPaths lets the tests use the same "@/..." imports as the app.
export default defineConfig({
    plugins: [tsconfigPaths()],
    test: {
        include: ["src/**/*.test.ts"],
    },
});

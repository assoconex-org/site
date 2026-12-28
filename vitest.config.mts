import tsconfigPaths from "vite-tsconfig-paths";
import { configDefaults, defineConfig } from "vitest/config";

// Unit tests of the site's rules (no browser needed: Node environment, Vitest's default).
// tsconfigPaths lets the tests use the same "@/..." imports as the app.
export default defineConfig({
    plugins: [tsconfigPaths()],
    test: {
        include: ["src/**/*.test.ts"],
        // Those need the local database: see vitest.int.config.mts.
        exclude: [...configDefaults.exclude, "src/**/*.int.test.ts"],
    },
});

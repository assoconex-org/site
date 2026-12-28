import { expect, test } from "@playwright/test";

const PAGES = ["/", "/qui-sommes-nous", "/adherer", "/mentions-legales", "/donnees-personnelles"];

test.describe("sharing and search engines", () => {
    test("every page has its own title and description", async ({ page }) => {
        const titles = new Set<string>();
        const descriptions = new Set<string | null>();
        for (const path of PAGES) {
            await page.goto(path);
            titles.add(await page.title());
            descriptions.add(await page.locator('meta[name="description"]').getAttribute("content"));
        }
        expect(titles.size).toBe(PAGES.length);
        expect(descriptions.size).toBe(PAGES.length);
    });

    test("a shared link shows an image", async ({ page, request }) => {
        await page.goto("/adherer");
        const image = await page.locator('meta[property="og:image"]').getAttribute("content");
        const response = await request.get(new URL(image!).pathname);
        expect(response.headers()["content-type"]).toBe("image/jpeg");
        await expect(page.locator('meta[property="og:image:alt"]')).toHaveAttribute("content", /.+/);
    });

    test("the sitemap lists every page at the real address", async ({ request }) => {
        const sitemap = await (await request.get("/sitemap.xml")).text();
        for (const path of PAGES) {
            expect(sitemap).toContain(`<loc>https://assoconex.fr${path === "/" ? "" : path}</loc>`);
        }
        expect(await (await request.get("/robots.txt")).text()).toContain("https://assoconex.fr/sitemap.xml");
    });

    test("only the real address can appear in search results", async ({ request }) => {
        const elsewhere = await request.get("/adherer");
        expect(elsewhere.headers()["x-robots-tag"]).toBe("noindex");
        const official = await request.get("/adherer", { headers: { host: "assoconex.fr" } });
        expect(official.headers()["x-robots-tag"]).toBeUndefined();
        expect(await official.text()).not.toContain('content="noindex');
    });
});

test("the content security policy is set and blocks nothing we use", async ({ page }) => {
    const violations: string[] = [];
    await page.exposeFunction("reportViolation", (violation: string) => violations.push(violation));
    await page.addInitScript(() => {
        document.addEventListener("securitypolicyviolation", (event) => {
            const { reportViolation } = window as unknown as { reportViolation: (violation: string) => void };
            reportViolation(`${event.violatedDirective}: ${event.blockedURI}`);
        });
    });
    for (const path of PAGES) {
        const response = await page.goto(path, { waitUntil: "load" });
        expect(response?.headers()["content-security-policy"]).toContain("default-src 'self'");
    }
    expect(violations).toEqual([]);
});

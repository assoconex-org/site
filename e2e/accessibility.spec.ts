import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** Automatic accessibility check (axe). It does not replace a try with the keyboard and VoiceOver. */
async function expectNoViolation(page: Page) {
    const { violations } = await new AxeBuilder({ page })
        .exclude("nextjs-portal") // the development tools of Next.js, absent online
        .exclude("iframe") // the Turnstile widget, made by Cloudflare
        .analyze();
    expect(violations.map(({ id, nodes }) => ({ id, where: nodes.map((node) => node.target) }))).toEqual([]);
}

test.use({ contextOptions: { reducedMotion: "reduce" } }); // no text caught halfway through an animation

for (const path of [
    "/", "/qui-sommes-nous", "/adherer", "/mentions-legales", "/donnees-personnelles", "/une-page-qui-nexiste-pas",
]) {
    test(`${path} has no accessibility violation`, async ({ page }) => {
        await page.goto(path);
        await expectNoViolation(page);
    });
}

test("the form with its errors has no accessibility violation", async ({ page }) => {
    await page.goto("/adherer");
    await page.getByLabel("Date de naissance *").fill("2020-01-01"); // shows the minors' block
    await page.locator('label[for="requested_status-active_member"]').click(); // shows the active members' block
    await page.getByRole("button", { name: /Envoyer ma demande/ }).click();
    await expect(page.locator(".field-error").first()).toBeVisible();
    await expectNoViolation(page);
});

test("the open mobile menu has no accessibility violation", async ({ page, isMobile }) => {
    test.skip(!isMobile, "the menu button only exists on phones");
    await page.goto("/");
    await page.getByRole("button", { name: /menu/i }).click();
    await expectNoViolation(page);
});

for (const path of ["/", "/qui-sommes-nous", "/adherer", "/donnees-personnelles"]) {
    test(`${path} fits the screen with the text twice as large`, async ({ page }) => {
        await page.goto(path);
        await page.addStyleTag({ content: "html { font-size: 200% }" });
        const overflow = () => page.evaluate(() => {
            const { scrollWidth, clientWidth } = document.documentElement;
            return scrollWidth - clientWidth;
        });
        await expect.poll(overflow).toBe(0);
    });
}

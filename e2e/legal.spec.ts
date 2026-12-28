import { expect, test } from "@playwright/test";

test.describe("legal pages", () => {
    for (const [link, path] of [
        ["Mentions légales", "/mentions-legales"],
        ["Données personnelles", "/donnees-personnelles"],
    ] as const) {
        test(`the footer leads to "${link}"`, async ({ page }) => {
            await page.goto("/");
            await page.getByRole("contentinfo").getByRole("link", { name: link }).click();
            await expect(page).toHaveURL(path);
            await expect(page.getByRole("heading", { level: 1 })).toHaveText(link);
        });
    }

    test("reading the privacy page from the form does not lose the answers", async ({ page }) => {
        await page.goto("/adherer");
        await page.getByLabel("Ville *").fill("Lille");
        const newTab = page.waitForEvent("popup");
        await page.locator("form").getByRole("link", { name: /Données personnelles/ }).click();
        await expect(await newTab).toHaveURL("/donnees-personnelles");
        await expect(page.getByLabel("Ville *")).toHaveValue("Lille");
    });
});

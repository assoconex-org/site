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

    test("the form leads to the privacy page", async ({ page }) => {
        await page.goto("/adherer");
        await page.locator("form").getByRole("link", { name: "Données personnelles" }).click();
        await expect(page).toHaveURL("/donnees-personnelles");
    });
});

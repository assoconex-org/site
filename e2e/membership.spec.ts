import { expect, test, type Page } from "@playwright/test";

const API = "**/api/membership-requests";
const THANKS = "Demande reçue";

/** The date of someone's birthday that many years ago, as the date field wants it. */
function bornYearsAgo(years: number): string {
    const date = new Date();
    date.setFullYear(date.getFullYear() - years, 0, 1);
    return `${date.getFullYear()}-01-01`;
}

/** Clicks a choice drawn as a pill: its real input is invisible, visitors click the label. */
async function choose(page: Page, name: string, value: string) {
    await page.locator(`label[for="${name}-${value}"]`).click();
}

/** Fills in the required fields only: an adult artist who asks to be a Conex member. */
async function fillRequiredFields(page: Page) {
    await page.getByLabel("Prénom *").fill("Essai");
    await page.getByLabel("Nom *", { exact: true }).fill("Playwright");
    await page.getByLabel("Date de naissance *").fill(bornYearsAgo(30));
    await page.getByLabel("Ville *").fill("Lille");
    await page.getByLabel("E-mail *", { exact: true }).fill("essai@example.com");
    await choose(page, "profile", "artist");
    await choose(page, "requested_status", "conex_member");
    await page.getByLabel("Parle-nous un peu de toi *").fill("Fausse demande de Playwright.");
}

const submitButton = (page: Page) => page.getByRole("button", { name: /Envoyer ma demande/ });

function countPosts(page: Page) {
    const posts = { count: 0 };
    page.on("request", (request) => {
        if (request.method() === "POST" && request.url().endsWith("/api/membership-requests")) {
            posts.count++;
        }
    });
    return posts;
}

test.beforeEach(async ({ page }) => {
    await page.goto("/adherer");
});

test("an adult artist joins, without image rights", async ({ page }) => {
    await fillRequiredFields(page);
    await page.getByLabel("Ton nom d'artiste").fill("DJ Essai");
    await submitButton(page).click();
    await expect(page.getByRole("heading", { name: THANKS })).toBeFocused();
    await expect(page.locator("form")).toHaveCount(0);
});

test("the whole form can be filled in and sent with the keyboard", async ({ page, isMobile }) => {
    test.skip(isMobile, "phones have no Tab key");
    const { keyboard } = page;
    /** Moves to the next field with Tab, and checks that it is the expected one. */
    const tabTo = async (id: string) => {
        await keyboard.press("Tab");
        await expect(page.locator(`[id="${id}"]`)).toBeFocused();
    };

    await page.getByLabel("Prénom *").focus();
    await keyboard.type("Essai");
    await tabTo("last_name");
    await keyboard.type("Clavier");
    await tabTo("birth_date");
    await page.getByLabel("Date de naissance *").fill(bornYearsAgo(30)); // typed differently by each browser
    await page.getByLabel("Ville *").focus();
    await keyboard.type("Lille");
    await tabTo("email");
    await keyboard.type("clavier@example.com");
    await tabTo("phone");
    await tabTo("social_links");
    await tabTo("profile-artist");
    await keyboard.press("ArrowRight");
    await expect(page.locator("#profile-motivated")).toBeChecked();
    await tabTo("disciplines-music");
    await keyboard.press("Space");
    await expect(page.locator("#disciplines-music")).toBeChecked();
    await page.locator("#work_link").focus();
    await tabTo("requested_status-conex_member");
    await keyboard.press("Space");
    await tabTo("about");
    await keyboard.type("Sans souris.");
    await tabTo("motivation");
    await submitButton(page).focus();
    await keyboard.press("Enter");
    await expect(page.getByRole("heading", { name: THANKS })).toBeFocused();
});

test("an active member says where and when to help", async ({ page }) => {
    await fillRequiredFields(page);
    await expect(page.getByText("Tes disponibilités")).toBeHidden();
    await choose(page, "requested_status", "active_member");
    await choose(page, "help_areas", "events");
    await choose(page, "help_areas", "other");
    await page.getByLabel("Précise où tu pourrais aider").fill("La cuisine");
    await choose(page, "availability", "weekends");
    await submitButton(page).click();
    await expect(page.getByRole("heading", { name: THANKS })).toBeVisible();
});

test("going back to Conex member forgets the help areas", async ({ page }) => {
    await fillRequiredFields(page);
    await choose(page, "requested_status", "active_member");
    await choose(page, "help_areas", "events");
    await choose(page, "requested_status", "conex_member");
    await submitButton(page).click();
    await expect(page.getByRole("heading", { name: THANKS })).toBeVisible();
});

test("a minor who accepts image rights must give a parent's email", async ({ page }) => {
    await fillRequiredFields(page);
    await expect(page.getByText("Tu as moins de 18 ans")).toBeHidden();
    await page.getByLabel("Date de naissance *").fill(bornYearsAgo(12));
    await expect(page.getByText("Tu as moins de 18 ans")).toBeVisible();
    await page.getByLabel(/J'accepte d'apparaître/).check();

    const parentEmail = page.getByLabel(/E-mail d'un parent/);
    await submitButton(page).click();
    await expect(parentEmail).toBeFocused();
    await expect(parentEmail).toHaveAccessibleDescription(/L'e-mail d'un parent est obligatoire/);

    await parentEmail.fill("parent@example.com");
    await submitButton(page).click();
    await expect(page.getByRole("heading", { name: THANKS })).toBeVisible();
});

test("an empty form shows a message under each required field and sends nothing", async ({ page }) => {
    const posts = countPosts(page);
    await submitButton(page).click();

    await expect(page.getByText("Ce champ est obligatoire.")).toHaveCount(8);
    await expect(page.getByLabel("Prénom *")).toBeFocused();
    await expect(page.getByLabel("Prénom *")).toHaveAccessibleDescription("Ce champ est obligatoire.");
    await expect(page.getByLabel("Prénom *")).toHaveAttribute("aria-invalid", "true");
    expect(posts.count).toBe(0);
});

test("a double click sends one request only", async ({ page }) => {
    const posts = countPosts(page);
    await fillRequiredFields(page);
    await submitButton(page).dblclick();
    await expect(page.getByRole("heading", { name: THANKS })).toBeVisible();
    expect(posts.count).toBe(1);
});

test.describe("while filling in", () => {
    test("a badly written email is reported on leaving the field, until it is fixed", async ({ page }) => {
        const email = page.getByLabel("E-mail *", { exact: true });
        const message = page.getByText("Cet e-mail n'a pas l'air valide.").and(page.locator(".field-error"));

        await email.pressSequentially("camille");
        await expect(message).toBeHidden();
        await email.blur();
        await expect(message).toBeVisible();
        await expect(page.getByRole("status")).toHaveText("Cet e-mail n'a pas l'air valide.");
        await email.pressSequentially("@example.com");
        await expect(message).toBeHidden();
    });

    test("a required field left empty is not reported before sending", async ({ page }) => {
        await page.getByLabel("Prénom *").focus();
        await page.getByLabel("Nom *", { exact: true }).focus();
        await page.getByLabel("Ville *").focus();
        await expect(page.locator(".field-error")).toHaveCount(0);
    });
});

test("an error on the last field does not push the button away from the click", async ({ page }) => {
    await fillRequiredFields(page);
    await page.getByLabel("E-mail *", { exact: true }).fill("camille");
    // Pressed on its top edge: with one more line above, the button would no longer be there on release.
    await submitButton(page).click({ position: { x: 20, y: 2 } });
    await expect(page.getByLabel("E-mail *", { exact: true })).toBeFocused();
    await expect(page.locator(".field-error")).toHaveCount(1);
});

test("a blocked anti-robot check is explained", async ({ page }) => {
    await page.route("https://challenges.cloudflare.com/**", (route) => route.abort());
    await page.clock.install();
    await page.reload();
    const posts = countPosts(page);
    await fillRequiredFields(page);
    await submitButton(page).click();
    await expect(page.getByRole("button", { name: "Envoi en cours…" })).toBeDisabled();
    await page.clock.runFor(10_000);
    await expect(page.getByRole("alert").filter({ hasText: "n'a pas abouti" })).toBeVisible();
    expect(posts.count).toBe(0);
});

test.describe("before the page is ready", () => {
    test("nothing can be sent, and the answers given early are taken into account", async ({ page }) => {
        // Holds the scripts back: the form is on screen, but nothing runs yet.
        let release = () => {};
        const released = new Promise<void>((resolve) => { release = resolve; });
        await page.route("**/_next/static/**/*.js*", async (route) => {
            await released;
            await route.continue();
        });
        await page.goto("/adherer", { waitUntil: "commit" });
        await page.getByLabel("Date de naissance *").fill(bornYearsAgo(12));
        await choose(page, "requested_status", "active_member");
        await expect(submitButton(page)).toBeDisabled();

        release();
        await expect(submitButton(page)).toBeEnabled();
        await expect(page.getByText("Tu as moins de 18 ans")).toBeVisible();
        await expect(page.getByText("Tes disponibilités")).toBeVisible();
    });

    test("without JavaScript, the form says what to do", async ({ browser }) => {
        const context = await browser.newContext({ javaScriptEnabled: false });
        const page = await context.newPage();
        await page.goto("/adherer");
        const message = page.locator("form noscript");
        await expect(message).toBeVisible();
        // Playwright leaves <noscript> out of the texts it reads, hence the HTML.
        expect(await message.innerHTML()).toContain("Ce formulaire a besoin de JavaScript");
        await expect(submitButton(page)).toBeDisabled();
        await context.close();
    });
});

test("touching the button without clicking does not hide the next error", async ({ page }) => {
    await submitButton(page).dispatchEvent("pointerdown");
    await submitButton(page).dispatchEvent("pointercancel");
    await page.waitForTimeout(400); // longer than CLICK_DELAY_MS
    await page.getByLabel("E-mail *", { exact: true }).fill("camille");
    await page.getByLabel("E-mail *", { exact: true }).blur();
    await expect(page.locator(".field-error")).toHaveCount(1);
});

test("the focused field stands out among the fields in error", async ({ page }) => {
    await submitButton(page).click();
    await expect(page.getByLabel("Prénom *")).toBeFocused();
    await expect(page.getByLabel("Prénom *")).toHaveCSS("outline-style", "solid");
    await expect(page.getByLabel("Nom *", { exact: true })).toHaveCSS("outline-style", "none");
});

test.describe("anti-robot check", () => {
    const SCRIPT = "https://challenges.cloudflare.com/turnstile/v0/api.js*";

    test("sending again works once the network is back", async ({ page }) => {
        await page.route(SCRIPT, (route) => route.abort());
        await page.reload();
        await fillRequiredFields(page);
        await page.unroute(SCRIPT);
        await submitButton(page).click();
        await expect(page.getByRole("heading", { name: THANKS })).toBeVisible();
    });

    test("a visitor asked to tick a box has all the time they need", async ({ page }) => {
        // A stand-in for Turnstile that asks for a click at once, and gives its token when told to.
        await page.route(SCRIPT, (route) => route.fulfill({
            contentType: "text/javascript",
            body: `window.turnstile = {
                render(container, options) {
                    options["before-interactive-callback"]();
                    window.tickTheBox = () => {
                        options["after-interactive-callback"]();
                        options.callback("XXXX.DUMMY.TOKEN.XXXX");
                    };
                    return "widget";
                },
                reset() {}, remove() {},
            };`,
        }));
        await page.clock.install();
        await page.reload();
        await fillRequiredFields(page);
        const instruction = page.getByText("coche la case ci-dessous");
        await expect(instruction).toBeVisible();
        await submitButton(page).click();
        await page.clock.runFor(60_000);
        await expect(page.getByRole("button", { name: "Envoi en cours…" })).toBeVisible();

        await page.evaluate("window.tickTheBox()");
        await expect(instruction).toBeHidden();
        await expect(page.getByRole("heading", { name: THANKS })).toBeVisible();
    });
});

test.describe("when the server refuses", () => {
    test("an expired check gives a new one, without losing the answers", async ({ page }) => {
        await page.route(API, (route) => route.fulfill({ status: 403, json: { error: "turnstile" } }), { times: 1 });
        await fillRequiredFields(page);
        await submitButton(page).click();
        await expect(page.getByRole("alert").filter({ hasText: "anti-robot" })).toHaveText(
            "La vérification anti-robot a expiré, réessaie.");
        await expect(page.getByLabel("Ville *")).toHaveValue("Lille");

        await submitButton(page).click();
        await expect(page.getByRole("heading", { name: THANKS })).toBeVisible();
    });

    test("the fields it names are shown in error", async ({ page }) => {
        const fieldErrors = { city: ["Message du serveur."] };
        await page.route(API, (route) => route.fulfill({ status: 400, json: { error: "validation", fieldErrors } }));
        await fillRequiredFields(page);
        await submitButton(page).click();
        await expect(page.getByLabel("Ville *")).toBeFocused();
        await expect(page.getByLabel("Ville *")).toHaveAccessibleDescription("Message du serveur.");
    });

    test("an error on a question that is not shown is explained too", async ({ page }) => {
        const fieldErrors = { parent_email: ["Message du serveur."] };
        await page.route(API, (route) => route.fulfill({ status: 400, json: { error: "validation", fieldErrors } }));
        await fillRequiredFields(page);
        await submitButton(page).click();
        await expect(page.getByRole("alert").filter({ hasText: "Recharge la page" })).toBeVisible();
    });

    test("the same answers sent again keep the same id, corrected ones get another", async ({ page }) => {
        const ids: string[] = [];
        await page.route(API, async (route) => {
            ids.push(route.request().postDataJSON().request_id);
            await route.abort(); // the answer gets lost
        });
        await fillRequiredFields(page);
        for (const city of ["Lille", "Lille", "Roubaix"]) {
            await page.getByLabel("Ville *").fill(city);
            const count = ids.length;
            await submitButton(page).click();
            await expect.poll(() => ids.length).toBe(count + 1);
            await expect(submitButton(page)).toBeEnabled();
        }
        expect(ids[0]).toBe(ids[1]);
        expect(ids[2]).not.toBe(ids[1]);
    });

    for (const [status, message] of [
        [429, "Trop d'envois d'un coup, réessaie dans une minute."],
        [500, "Oups, ça n'a pas marché. Réessaie, ou écris-nous à conex.event@gmail.com."],
    ] as const) {
        test(`an error ${status} is explained`, async ({ page }) => {
            await page.route(API, (route) => route.fulfill({ status, json: { error: "x" } }));
            await fillRequiredFields(page);
            await submitButton(page).click();
            await expect(page.getByRole("alert").filter({ hasText: message })).toBeVisible();
            await expect(submitButton(page)).toBeEnabled();
        });
    }

    test("a lost connection is explained", async ({ page }) => {
        await page.route(API, (route) => route.abort());
        await fillRequiredFields(page);
        await submitButton(page).click();
        await expect(page.getByRole("alert").filter({ hasText: "Oups" })).toBeVisible();
    });
});

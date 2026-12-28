import { describe, expect, it } from "vitest";
import { findVisibleBlocks, toRequestPayload } from "./payload";
import { parseMembershipRequest } from "./schema";

const TODAY = new Date(2026, 11, 15);

/** The answers of the form, as the browser gives them: a ticked box appears once per value. */
function answers(...entries: [name: string, value: string][]): FormData {
    const form = new FormData();
    for (const [name, value] of entries) {
        form.append(name, value);
    }
    return form;
}

const ADULT: [string, string] = ["birth_date", "1995-06-01"];
const MINOR: [string, string] = ["birth_date", "2014-03-10"];
const CONSENT: [string, string] = ["image_consent_requested", "true"];
const PARENT_EMAIL: [string, string] = ["parent_email", "parent@example.com"];

describe("toRequestPayload", () => {
    it("copies the texts", () => {
        expect(toRequestPayload(answers(["city", "Lille"]), TODAY)).toMatchObject({ city: "Lille" });
    });

    it("leaves out the empty fields", () => {
        expect(toRequestPayload(answers(["phone", ""], ["city", "  "]), TODAY)).toEqual({
            image_consent_requested: false,
        });
    });

    it("gathers the ticked boxes in a list, even when there is only one", () => {
        const form = answers(["disciplines", "music"], ["disciplines", "dance"], ["requested_status", "active_member"],
            ["help_areas", "events"]);
        expect(toRequestPayload(form, TODAY)).toMatchObject({
            disciplines: ["music", "dance"],
            help_areas: ["events"],
        });
    });

    it("turns the image rights box into true or false", () => {
        expect(toRequestPayload(answers(CONSENT), TODAY).image_consent_requested).toBe(true);
        expect(toRequestPayload(answers(), TODAY).image_consent_requested).toBe(false);
    });

    describe("leaves out the answers of the blocks that are hidden again", () => {
        it.each<[string, [string, string][], [string, string][]]>([
            ["artist_name", [["artist_name", "DJ"], ["profile", "artist"]],
                [["artist_name", "DJ"], ["profile", "motivated"]]],
            ["help_areas", [["help_areas", "events"], ["requested_status", "active_member"]],
                [["help_areas", "events"], ["requested_status", "conex_member"]]],
            ["availability", [["availability", "both"], ["requested_status", "active_member"]],
                [["availability", "both"], ["requested_status", "conex_member"]]],
            ["disciplines_other", [["disciplines_other", "Cirque"], ["disciplines", "other"]],
                [["disciplines_other", "Cirque"], ["disciplines", "music"]]],
            ["help_areas_other",
                [["help_areas_other", "Cuisine"], ["help_areas", "other"], ["requested_status", "active_member"]],
                [["help_areas_other", "Cuisine"], ["help_areas", "other"], ["requested_status", "conex_member"]]],
            ["referral_source_other", [["referral_source_other", "Affiche"], ["referral_source", "other"]],
                [["referral_source_other", "Affiche"], ["referral_source", "social_media"]]],
        ])("%s", (field, shown, hidden) => {
            expect(toRequestPayload(answers(...shown), TODAY)).toHaveProperty(field);
            expect(toRequestPayload(answers(...hidden), TODAY)).not.toHaveProperty(field);
        });
    });

    it("sends a parent's email only for a minor who accepts image rights", () => {
        expect(toRequestPayload(answers(MINOR, CONSENT, PARENT_EMAIL), TODAY)).toHaveProperty("parent_email");
        expect(toRequestPayload(answers(MINOR, PARENT_EMAIL), TODAY)).not.toHaveProperty("parent_email");
        expect(toRequestPayload(answers(ADULT, CONSENT, PARENT_EMAIL), TODAY)).not.toHaveProperty("parent_email");
    });

    it("gives a request that the rules accept, after changing one's mind everywhere", () => {
        const form = answers(
            ["first_name", "Camille"], ["last_name", "Exemple"], ADULT, ["city", "Lille"],
            ["email", "camille@example.com"], ["about", "Je mixe."],
            ["profile", "motivated"], ["artist_name", "DJ"],
            ["requested_status", "conex_member"], ["help_areas", "other"], ["help_areas_other", "Cuisine"],
            ["availability", "both"], PARENT_EMAIL,
        );
        expect(parseMembershipRequest(toRequestPayload(form, TODAY), TODAY)).toMatchObject({ success: true });
    });
});

describe("findVisibleBlocks", () => {
    it("shows no extra block on an empty form", () => {
        expect(Object.values(findVisibleBlocks(answers(), TODAY))).not.toContain(true);
    });

    it("follows the answers", () => {
        const form = answers(MINOR, ["profile", "artist"], ["requested_status", "active_member"],
            ["disciplines", "other"], ["help_areas", "other"], ["referral_source", "other"], CONSENT);
        expect(Object.values(findVisibleBlocks(form, TODAY))).not.toContain(false);
    });
});

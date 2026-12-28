import { describe, expect, it } from "vitest";
import { parseMembershipRequest } from "./schema";

const TODAY = new Date(2026, 11, 15); // 15 December 2026, local time (months start at 0)

const MINOR_BIRTH_DATE = "2014-03-10";

/** The smallest valid request: an adult, required fields only. Each test changes what it checks. */
const VALID_REQUEST = {
    first_name: "Camille",
    last_name: "Exemple",
    birth_date: "1995-06-01",
    city: "Lille",
    email: "camille@exemple.fr",
    profile: "motivated",
    requested_status: "conex_member",
    about: "Je filme les concerts de mes potes.",
};

/** Validates VALID_REQUEST with some fields replaced or added. */
function parseWith(changes: Record<string, unknown>) {
    return parseMembershipRequest({ ...VALID_REQUEST, ...changes }, TODAY);
}

/** The accepted data; fails the test, showing the errors, if the request is refused. */
function acceptedData(changes: Record<string, unknown> = {}) {
    const result = parseWith(changes);
    if (!result.success) {
        throw new Error(`Refused: ${JSON.stringify(result.fieldErrors)}`);
    }
    return result.data;
}

/** The names of the fields in error; an empty list if the request is accepted. */
function fieldsInError(changes: Record<string, unknown>): string[] {
    const result = parseWith(changes);
    return result.success ? [] : Object.keys(result.fieldErrors);
}

describe("parseMembershipRequest", () => {
    describe("required fields", () => {
        it("accepts a request with only the required fields", () => {
            expect(acceptedData()).toMatchObject(VALID_REQUEST);
        });

        it.each(Object.keys(VALID_REQUEST))("refuses a request without %s", (field) => {
            expect(fieldsInError({ [field]: undefined })).toEqual([field]);
        });

        it.each(Object.keys(VALID_REQUEST))("asks for %s when it is empty", (field) => {
            const result = parseWith({ [field]: "" });
            expect(result).toEqual({
                success: false,
                fieldErrors: { [field]: ["Ce champ est obligatoire."] },
            });
        });

        it("refuses a text made of spaces only", () => {
            expect(fieldsInError({ about: "   " })).toEqual(["about"]);
        });

        it.each([null, "text", 42, []])("refuses %j, which is not a form", (input) => {
            expect(parseMembershipRequest(input, TODAY).success).toBe(false);
        });
    });

    describe("formats", () => {
        it("refuses a malformed email", () => {
            expect(fieldsInError({ email: "pas-un-mail" })).toEqual(["email"]);
        });

        it.each([
            ["in the future", "2027-01-01"],
            ["more than 120 years ago", "1890-01-01"],
            ["on a day that does not exist", "2026-02-30"],
            ["not a date", "abc"],
        ])("refuses a birth date %s", (_case, birthDate) => {
            expect(fieldsInError({ birth_date: birthDate })).toEqual(["birth_date"]);
        });

        it.each(["http://monsite.fr", "https://monsite.fr/portfolio"])("accepts the work link %s", (link) => {
            expect(acceptedData({ work_link: link }).work_link).toBe(link);
        });

        it.each(["monsite", "javascript:alert(1)", "ftp://monsite.fr"])("refuses the work link %s", (link) => {
            expect(fieldsInError({ work_link: link })).toEqual(["work_link"]);
        });
    });

    describe("maximum lengths", () => {
        // [field, maximum, what the field needs around it to be allowed]
        it.each<[string, number, Record<string, unknown>]>([
            ["first_name", 100, {}],
            ["last_name", 100, {}],
            ["city", 100, {}],
            ["artist_name", 100, { profile: "artist" }],
            ["phone", 30, {}],
            ["social_links", 500, {}],
            ["disciplines_other", 200, { disciplines: ["other"] }],
            ["help_areas_other", 200, { requested_status: "active_member", help_areas: ["other"] }],
            ["referral_source_other", 200, { referral_source: "other" }],
            ["about", 2000, {}],
            ["motivation", 2000, {}],
        ])("limits %s to %i characters", (field, max, context) => {
            expect(fieldsInError({ ...context, [field]: "a".repeat(max) })).toEqual([]);
            expect(fieldsInError({ ...context, [field]: "a".repeat(max + 1) })).toEqual([field]);
        });

        it("limits work_link to 500 characters", () => {
            const start = "https://monsite.fr/";
            expect(fieldsInError({ work_link: start.padEnd(500, "a") })).toEqual([]);
            expect(fieldsInError({ work_link: start.padEnd(501, "a") })).toEqual(["work_link"]);
        });

        // Checked on the message: an address this long could also be refused for its format.
        it.each([
            ["email", {}],
            ["parent_email", { birth_date: MINOR_BIRTH_DATE, image_consent_requested: true }],
        ])("limits %s to 254 characters", (field, context) => {
            const result = parseWith({ ...context, [field]: `${"a".repeat(244)}@exemple.fr` });
            expect(result.success).toBe(false);
            expect(result.success || result.fieldErrors[field]).toContain(
                "C'est trop long (254 caractères maximum).",
            );
        });
    });

    describe("lists of choices", () => {
        it.each([
            ["profile", "boss"],
            ["requested_status", "president"],
            ["disciplines", ["cuisine"]],
            ["referral_source", "television"],
        ])("refuses an unknown value for %s", (field, value) => {
            expect(fieldsInError({ [field]: value })).toEqual([field]);
        });

        it.each([
            ["help_areas", ["cuisine"]],
            ["availability", "never"],
        ])("refuses an unknown value for %s (active member)", (field, value) => {
            expect(fieldsInError({ requested_status: "active_member", [field]: value })).toEqual([field]);
        });

        it("accepts several disciplines", () => {
            expect(acceptedData({ disciplines: ["music", "dance"] }).disciplines).toEqual(["music", "dance"]);
        });
    });

    describe("rules between fields", () => {
        it("accepts an artist name from an artist only", () => {
            expect(fieldsInError({ profile: "artist", artist_name: "DJ Exemple" })).toEqual([]);
            expect(fieldsInError({ profile: "motivated", artist_name: "DJ Exemple" })).toEqual(["artist_name"]);
        });

        it.each([
            ["help_areas", ["events"]],
            ["availability", "weekends"],
        ])("accepts %s from an active member only", (field, value) => {
            expect(fieldsInError({ requested_status: "active_member", [field]: value })).toEqual([]);
            expect(fieldsInError({ requested_status: "conex_member", [field]: value })).toEqual([field]);
        });

        it.each([
            ["disciplines", ["other"], ["music"], {}],
            ["help_areas", ["other"], ["events"], { requested_status: "active_member" }],
            ["referral_source", "other", "word_of_mouth", {}],
        ])("asks for details when %s is \"other\", and only then", (field, other, notOther, context) => {
            const details = `${field}_other`;
            expect(fieldsInError({ ...context, [field]: other, [details]: "Le cirque" })).toEqual([]);
            expect(fieldsInError({ ...context, [field]: other })).toEqual([details]);
            expect(fieldsInError({ ...context, [field]: notOther, [details]: "Le cirque" })).toEqual([details]);
            expect(fieldsInError({ ...context, [details]: "Le cirque" })).toEqual([details]);
        });

        it("reports these rules together with the other errors", () => {
            // No profile chosen: the form sends nothing for it. The visitor must still see both errors at once.
            const changes = { profile: undefined, disciplines: ["other"] };
            expect(fieldsInError(changes).sort()).toEqual(["disciplines_other", "profile"]);
        });
    });

    describe("a parent's email", () => {
        const PARENT_EMAIL = "parent@exemple.fr";

        it("is required for a minor who accepts image rights", () => {
            const minor = { birth_date: MINOR_BIRTH_DATE, image_consent_requested: true };
            expect(fieldsInError(minor)).toEqual(["parent_email"]);
            expect(fieldsInError({ ...minor, parent_email: PARENT_EMAIL })).toEqual([]);
        });

        it("must be a valid email", () => {
            const minor = { birth_date: MINOR_BIRTH_DATE, image_consent_requested: true };
            expect(fieldsInError({ ...minor, parent_email: "pas-un-mail" })).toEqual(["parent_email"]);
        });

        it("is refused for a minor who does not accept image rights", () => {
            expect(fieldsInError({ birth_date: MINOR_BIRTH_DATE, parent_email: PARENT_EMAIL })).toEqual([
                "parent_email",
            ]);
        });

        it("is refused for an adult", () => {
            expect(fieldsInError({ image_consent_requested: true, parent_email: PARENT_EMAIL })).toEqual([
                "parent_email",
            ]);
        });
    });

    describe("cleaning", () => {
        it("removes the spaces around texts", () => {
            const data = acceptedData({ city: " Lille ", email: " camille@exemple.fr " });
            expect(data.city).toBe("Lille");
            expect(data.email).toBe("camille@exemple.fr");
        });

        it.each(["phone", "social_links", "work_link", "motivation", "artist_name", "parent_email"])(
            "leaves out %s when it is empty",
            (field) => {
                expect(acceptedData({ [field]: "" })).not.toHaveProperty(field);
                expect(acceptedData({ [field]: "   " })).not.toHaveProperty(field);
            },
        );

        it("reads an unticked image rights box as false", () => {
            expect(acceptedData().image_consent_requested).toBe(false);
        });

        it.each([
            ["state", "accepted"],
            ["current_status", "active_member"],
            ["decided_at", "2026-12-15"],
            ["notified_at", "2026-12-15"],
        ])("ignores %s: only the board fills it in", (field, value) => {
            expect(acceptedData({ [field]: value })).not.toHaveProperty(field);
        });
    });
});

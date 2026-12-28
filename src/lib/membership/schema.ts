import { z } from "zod";
import { isMinor, todayInParis } from "./age";
import {
    AVAILABILITIES,
    DISCIPLINES,
    HELP_AREAS,
    MEMBER_STATUSES,
    PROFILES,
    REFERRAL_SOURCES,
    type Option,
} from "./options";

/**
 * The rules of the membership form, shared by the browser (to help the visitor)
 * and the server (which never trusts what it receives).
 * Field names are the columns of the database, see site/projet/modele-donnees.md.
 */

// Without this, Zod tries to generate code to go faster, which our security policy forbids (next.config.ts).
z.config({ jitless: true });

const MAX_LENGTH = {
    name: 100,
    email: 254,
    phone: 30,
    link: 500,
    details: 200, // the "Précise…" fields
    longText: 2000,
};

const MAX_AGE = 120;

const REQUIRED = "Ce champ est obligatoire.";
const INVALID_EMAIL = "Cet e-mail n'a pas l'air valide.";
const INVALID_DATE = "Cette date n'a pas l'air valide.";
const INVALID_LINK = "Ce lien n'a pas l'air valide : il doit commencer par http:// ou https://.";
const INVALID_CHOICE = "Ce choix n'existe pas.";
const DETAILS_REQUIRED = "Précise ta réponse.";
const PARENT_EMAIL_REQUIRED = "L'e-mail d'un parent est obligatoire si tu acceptes le droit à l'image.";
const NOT_EXPECTED = "Ce champ ne correspond pas à tes autres réponses.";

function tooLong(max: number): string {
    return `C'est trop long (${max} caractères maximum).`;
}

/** Zod option that picks the message: a missing field is not a badly filled one. */
function requiredOr(message: string) {
    return { error: (issue: { input?: unknown }) => (issue.input === undefined ? REQUIRED : message) };
}

function text(max: number) {
    return z.string(REQUIRED).max(max, tooLong(max));
}

function email() {
    return z.email(requiredOr(INVALID_EMAIL)).max(MAX_LENGTH.email, tooLong(MAX_LENGTH.email));
}

function choice<const T extends readonly Option[]>(options: T) {
    const values: T[number]["value"][] = options.map((option) => option.value);
    return z.enum(values, requiredOr(INVALID_CHOICE));
}

/** Each field on its own. z.object drops the fields not listed here (`state`, `notified_at`…). */
const membershipRequestSchema = z.object({
    first_name: text(MAX_LENGTH.name),
    last_name: text(MAX_LENGTH.name),
    birth_date: z.iso.date(requiredOr(INVALID_DATE)),
    city: text(MAX_LENGTH.name),
    email: email(),
    phone: text(MAX_LENGTH.phone).optional(),
    social_links: text(MAX_LENGTH.link).optional(),
    parent_email: email().optional(),

    profile: choice(PROFILES),
    artist_name: text(MAX_LENGTH.name).optional(),
    disciplines: z.array(choice(DISCIPLINES)).optional(),
    disciplines_other: text(MAX_LENGTH.details).optional(),
    // http and https only: a "javascript:" link would run code when clicked.
    work_link: z
        .url({ protocol: /^https?$/, hostname: z.regexes.domain, error: INVALID_LINK })
        .max(MAX_LENGTH.link, tooLong(MAX_LENGTH.link))
        .optional(),

    requested_status: choice(MEMBER_STATUSES),
    help_areas: z.array(choice(HELP_AREAS)).optional(),
    help_areas_other: text(MAX_LENGTH.details).optional(),
    availability: choice(AVAILABILITIES).optional(),

    about: text(MAX_LENGTH.longText),
    motivation: text(MAX_LENGTH.longText).optional(),
    referral_source: choice(REFERRAL_SOURCES).optional(),
    referral_source_other: text(MAX_LENGTH.details).optional(),
    image_consent_requested: z.boolean().default(false),
});

export type MembershipRequestInput = z.infer<typeof membershipRequestSchema>;

/** The error messages of each field in error, by field name. */
export type FieldErrors = Record<string, string[]>;

export type MembershipRequestResult =
    | { success: true; data: MembershipRequestInput }
    | { success: false; fieldErrors: FieldErrors };

/**
 * Checks a membership request and cleans it (spaces around texts, empty fields).
 *
 * @param input what the form or the API received: it can be anything
 * @param today defaults to today in France; passed by tests to get a fixed date
 * @returns the cleaned request, or every error at once (`fieldErrors` is empty if `input` is not an object)
 */
export function parseMembershipRequest(input: unknown, today: Date = todayInParis()): MembershipRequestResult {
    const fields = withoutEmptyFields(input);
    const result = membershipRequestSchema.safeParse(fields);

    // Checked apart rather than with Zod's superRefine, which is skipped as soon as a field is missing:
    // the visitor would discover these errors only after fixing the first ones.
    const ruleErrors = checkRulesBetweenFields(fields, today);

    if (result.success && Object.keys(ruleErrors).length === 0) {
        return { success: true, data: result.data };
    }
    const ownErrors = result.success ? {} : z.flattenError(result.error).fieldErrors;
    // A field's own error comes first: "not valid" helps more than "does not match".
    return { success: false, fieldErrors: { ...ruleErrors, ...ownErrors } };
}

/** Trims the texts and removes the empty ones, so "left empty" and "not sent" mean the same thing. */
function withoutEmptyFields(input: unknown): unknown {
    if (!isRecord(input)) {
        return input;
    }
    const trimmed = Object.entries(input).map(([name, value]) => [
        name,
        typeof value === "string" ? value.trim() : value,
    ]);
    return Object.fromEntries(trimmed.filter(([, value]) => value !== ""));
}

/** The rules that depend on several fields, or on today's date. The values are not checked yet at this point. */
function checkRulesBetweenFields(fields: unknown, today: Date): FieldErrors {
    if (!isRecord(fields)) {
        return {};
    }
    const errors: FieldErrors = {};
    const isFilled = (name: string) => fields[name] !== undefined;

    const birthDate = typeof fields.birth_date === "string" ? fields.birth_date : "";
    // "YYYY-MM-DD" texts sort in date order, so they can be compared directly.
    if (birthDate > toIsoDate(today) || birthDate < toIsoDate(today, MAX_AGE)) {
        errors.birth_date = [INVALID_DATE];
    }

    const needsParentEmail = isMinor(birthDate, today) && fields.image_consent_requested === true;
    if (needsParentEmail && !isFilled("parent_email")) {
        errors.parent_email = [PARENT_EMAIL_REQUIRED];
    }
    if (!needsParentEmail && isFilled("parent_email")) {
        errors.parent_email = [NOT_EXPECTED];
    }

    if (fields.profile !== "artist" && isFilled("artist_name")) {
        errors.artist_name = [NOT_EXPECTED];
    }

    if (fields.requested_status !== "active_member") {
        for (const name of ["help_areas", "availability"]) {
            if (isFilled(name)) {
                errors[name] = [NOT_EXPECTED];
            }
        }
    }

    for (const name of ["disciplines", "help_areas", "referral_source"]) {
        const detailsName = `${name}_other`;
        const isOtherChosen = [fields[name]].flat().includes("other"); // one choice, or a list of them
        if (isOtherChosen && !isFilled(detailsName)) {
            errors[detailsName] = [DETAILS_REQUIRED];
        }
        if (!isOtherChosen && isFilled(detailsName)) {
            errors[detailsName] = [NOT_EXPECTED];
        }
    }

    return errors;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

/** The local date as "YYYY-MM-DD", `yearsAgo` years earlier. */
function toIsoDate(date: Date, yearsAgo = 0): string {
    const year = String(date.getFullYear() - yearsAgo).padStart(4, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

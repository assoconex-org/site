import { isMinor } from "./age";

/** The fields where several boxes can be ticked: sent as lists. */
const LIST_FIELDS = ["disciplines", "help_areas"];

/**
 * Turns the answers of the form into the request to send: ticked boxes become lists,
 * empty fields are left out, and so are the answers of the blocks that no longer apply
 * (help areas chosen before going back to "Membre Conex", for example).
 * Only sorts the answers: the rules are in schema.ts.
 */
export function toRequestPayload(form: FormData, today: Date = new Date()): Record<string, unknown> {
    const payload: Record<string, unknown> = {};
    for (const name of new Set(form.keys())) {
        const values = form.getAll(name).filter((value) => typeof value === "string" && value.trim() !== "");
        if (values.length > 0) {
            payload[name] = LIST_FIELDS.includes(name) ? values : values[0];
        }
    }
    payload.image_consent_requested = form.has("image_consent_requested");

    const isActiveMember = form.get("requested_status") === "active_member";
    const isMinorApplicant = isMinor(String(form.get("birth_date") ?? ""), today);
    const isExpected: Record<string, boolean> = {
        artist_name: form.get("profile") === "artist",
        disciplines_other: form.getAll("disciplines").includes("other"),
        help_areas: isActiveMember,
        help_areas_other: isActiveMember && form.getAll("help_areas").includes("other"),
        availability: isActiveMember,
        referral_source_other: form.get("referral_source") === "other",
        parent_email: isMinorApplicant && payload.image_consent_requested === true,
    };
    return Object.fromEntries(Object.entries(payload).filter(([name]) => isExpected[name] ?? true));
}

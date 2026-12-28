import { isMinor, todayInParis } from "./age";

/** The fields where several boxes can be ticked: sent as lists. */
const LIST_FIELDS = ["disciplines", "help_areas"];

/** The questions that only appear with certain answers. */
export type VisibleBlocks = {
    minor: boolean;
    artistName: boolean;
    disciplinesOther: boolean;
    activeMember: boolean;
    helpAreasOther: boolean;
    referralSourceOther: boolean;
    /** The parent's email is shown to every minor, but only expected with the image rights. */
    parentEmailExpected: boolean;
};

/** Which of these questions the answers of the form call for. */
export function findVisibleBlocks(form: FormData, today: Date = todayInParis()): VisibleBlocks {
    const minor = isMinor(String(form.get("birth_date") ?? ""), today);
    const activeMember = form.get("requested_status") === "active_member";
    return {
        minor,
        artistName: form.get("profile") === "artist",
        disciplinesOther: form.getAll("disciplines").includes("other"),
        activeMember,
        helpAreasOther: activeMember && form.getAll("help_areas").includes("other"),
        referralSourceOther: form.get("referral_source") === "other",
        parentEmailExpected: minor && form.has("image_consent_requested"),
    };
}

/**
 * Turns the answers of the form into the request to send: ticked boxes become lists,
 * empty fields are left out, and so are the answers of the blocks that no longer apply
 * (help areas chosen before going back to "Membre Conex", for example).
 * Only sorts the answers: the rules are in schema.ts.
 */
export function toRequestPayload(form: FormData, today: Date = todayInParis()): Record<string, unknown> {
    const payload: Record<string, unknown> = {};
    for (const name of new Set(form.keys())) {
        const values = form.getAll(name).filter((value) => typeof value === "string" && value.trim() !== "");
        if (values.length > 0) {
            payload[name] = LIST_FIELDS.includes(name) ? values : values[0];
        }
    }
    payload.image_consent_requested = form.has("image_consent_requested");

    const blocks = findVisibleBlocks(form, today);
    const isExpected: Record<string, boolean> = {
        artist_name: blocks.artistName,
        disciplines_other: blocks.disciplinesOther,
        help_areas: blocks.activeMember,
        help_areas_other: blocks.helpAreasOther,
        availability: blocks.activeMember,
        referral_source_other: blocks.referralSourceOther,
        parent_email: blocks.parentEmailExpected,
    };
    return Object.fromEntries(Object.entries(payload).filter(([name]) => isExpected[name] ?? true));
}

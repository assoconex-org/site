import { CONTACT_EMAIL } from "@/lib/contact";
import type { FieldErrors, MembershipRequestInput } from "@/lib/membership/schema";

export type SendResult =
    | { status: "sent" }
    | { status: "invalid"; fieldErrors: FieldErrors }
    | { status: "failed"; message: string };

const DEFAULT_MESSAGE = `Oups, ça n'a pas marché. Réessaie, ou écris-nous à ${CONTACT_EMAIL}.`;

/** What the visitor reads for the refusals of the API (see api/membership-requests/handler.ts). */
const MESSAGES: Record<number, string> = {
    403: "La vérification anti-robot a expiré, réessaie.",
    429: "Trop d'envois d'un coup, réessaie dans une minute.",
};

/**
 * Sends a checked request to the API and says, in words for the visitor, how it went. Never throws.
 *
 * @param requestId the same when the same answers are sent again: they are then recorded only once
 */
export async function sendRequest(
    request: MembershipRequestInput,
    requestId: string,
    turnstileToken: string,
): Promise<SendResult> {
    try {
        const response = await fetch("/api/membership-requests", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ ...request, request_id: requestId, turnstile_token: turnstileToken }),
        });
        if (response.ok) {
            return { status: "sent" };
        }
        if (response.status === 400) {
            const { fieldErrors }: { fieldErrors?: FieldErrors } = await response.json();
            if (fieldErrors) {
                return { status: "invalid", fieldErrors };
            }
        }
        return { status: "failed", message: MESSAGES[response.status] ?? DEFAULT_MESSAGE };
    } catch {
        return { status: "failed", message: DEFAULT_MESSAGE }; // no connection, or an unreadable answer
    }
}

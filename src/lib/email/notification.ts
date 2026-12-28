import { Resend } from "resend";
import { CONTACT_EMAIL } from "@/lib/contact";
import type { NotificationRequest } from "@/lib/data/membership-requests";
import { isMinor, todayInParis } from "@/lib/membership/age";
import { MEMBER_STATUSES, PROFILES, type Option } from "@/lib/membership/options";
import { wait } from "@/lib/wait";

/** The email that tells the board about a new membership request. */

export type EmailMessage = {
    subject: string;
    text: string;
    /** Resend sends only one email per key, even if we ask twice (it remembers keys for 24 hours). */
    idempotencyKey: string;
};

export type SendEmail = (message: EmailMessage) => Promise<{ ok: boolean }>;

/** The domain checked by Resend; nobody reads this address. */
const FROM = "Conex <site@notifications.assoconex.fr>";

const PARIS_DATE = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });
const PARIS_TIME = new Intl.DateTimeFormat("fr-FR", { timeStyle: "short", timeZone: "Europe/Paris" });

export type EmailSettings = {
    /** "resend" sends for real, "log" writes in the console. */
    EMAIL_TRANSPORT?: string;
    RESEND_API_KEY?: string;
};

/** Picks the sender for this environment. Throws on incomplete settings, rather than losing emails silently. */
export function createSendEmail({ EMAIL_TRANSPORT, RESEND_API_KEY }: EmailSettings): SendEmail {
    if (EMAIL_TRANSPORT === "log") {
        return createLogSender();
    }
    if (EMAIL_TRANSPORT === "resend" && RESEND_API_KEY) {
        return createResendSender(RESEND_API_KEY, FROM, CONTACT_EMAIL);
    }
    throw new Error('EMAIL_TRANSPORT must be "log", or "resend" with a RESEND_API_KEY');
}

/** Sends for real, through Resend. */
export function createResendSender(apiKey: string, from: string, to: string): SendEmail {
    const resend = new Resend(apiKey);
    return async ({ subject, text, idempotencyKey }) => {
        const { error } = await resend.emails.send({ from, to, subject, text }, { idempotencyKey });
        if (error) {
            console.error(`Resend refused ${idempotencyKey}: ${error.name} ${error.message}`);
        }
        return { ok: error === null };
    };
}

/** Writes the email in the console: for local work and the end-to-end tests. */
export function createLogSender(): SendEmail {
    return async ({ subject, text }) => {
        console.info(`[email not sent] ${subject}\n${text}`);
        return { ok: true };
    };
}

/**
 * Personal data stays in the database: the email only says who asks to join, so that
 * nothing more has to be deleted from the mailbox (see site/projet/securite-rgpd.md).
 */
export function buildNotificationEmail(
    request: NotificationRequest,
    today: Date = todayInParis(),
): { subject: string; text: string } {
    const name = `${request.first_name} ${request.last_name}`.replace(/\s+/g, " ");
    const createdAt = new Date(request.created_at);
    const text = [
        `${name} demande à rejoindre Conex.`,
        "",
        `Ville : ${request.city}`,
        `Profil : ${labelOf(PROFILES, request.profile)}`,
        `Statut demandé : ${labelOf(MEMBER_STATUSES, request.requested_status)}`,
        `Mineur : ${isMinor(request.birth_date, today) ? "oui" : "non"}`,
        `Reçue le ${PARIS_DATE.format(createdAt)} à ${PARIS_TIME.format(createdAt)}`,
        "",
        "Le détail est dans Supabase, table membership_requests.",
        "Pense à supprimer ce mail une fois la demande traitée.",
    ].join("\n");
    return { subject: `Nouvelle demande d'adhésion : ${name}`, text };
}

/** The pauses between the attempts: long enough for a rate limit or a short failure to pass. */
const RETRY_DELAYS_MS = [1000, 4000];

/**
 * Tells the board about a request. Never throws: returns false once every attempt has failed.
 *
 * @param waitFn replaced in tests, to run without the pauses
 */
export async function notifyWithRetry(
    send: SendEmail,
    request: NotificationRequest,
    waitFn: typeof wait = wait,
): Promise<boolean> {
    const message: EmailMessage = {
        ...buildNotificationEmail(request),
        idempotencyKey: `membership-request/${request.id}`,
    };
    for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
        if (attempt > 0) {
            await waitFn(RETRY_DELAYS_MS[attempt - 1]);
        }
        try {
            const { ok } = await send(message);
            if (ok) {
                return true;
            }
        } catch (error) {
            console.error(`Attempt ${attempt + 1} failed for ${message.idempotencyKey}:`, error);
        }
    }
    return false;
}

function labelOf(options: readonly Option[], value: string): string {
    return options.find((option) => option.value === value)?.label ?? value;
}

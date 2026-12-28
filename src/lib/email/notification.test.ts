import { afterEach, describe, expect, it, vi } from "vitest";
import type { NotificationRequest } from "@/lib/data/membership-requests";
import {
    buildNotificationEmail,
    createLogSender,
    createResendSender,
    createSendEmail,
    notifyWithRetry,
    type EmailMessage,
    type SendEmail,
} from "./notification";

const TODAY = new Date(2026, 11, 15);

const REQUEST: NotificationRequest = {
    id: "11111111-1111-4111-8111-111111111111",
    first_name: "Camille",
    last_name: "Exemple",
    city: "Lille",
    profile: "artist",
    requested_status: "active_member",
    birth_date: "1995-06-01",
    created_at: "2026-12-15T17:05:00+00:00",
};

const MESSAGE: EmailMessage = { subject: "Sujet", text: "Texte", idempotencyKey: "membership-request/1" };

afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
});

describe("buildNotificationEmail", () => {
    it("says who asks to join, in French", () => {
        const { subject, text } = buildNotificationEmail(REQUEST, TODAY);

        expect(subject).toBe("Nouvelle demande d'adhésion : Camille Exemple");
        expect(text).toContain("Camille Exemple");
        expect(text).toContain("Ville : Lille");
        expect(text).toContain("Profil : Artiste");
        expect(text).toContain("Statut demandé : Membre actif");
        expect(text).toContain("Mineur : non");
    });

    it("gives the date in Paris time", () => {
        expect(buildNotificationEmail(REQUEST, TODAY).text).toContain("Reçue le 15 décembre 2026 à 18:05");
    });

    it("tells when the person is a minor", () => {
        const minor = { ...REQUEST, birth_date: "2014-03-10" };
        expect(buildNotificationEmail(minor, TODAY).text).toContain("Mineur : oui");
    });

    it("leaves out the contact details and the free texts, even if it receives them", () => {
        const fullRow = { ...REQUEST, email: "camille@example.com", phone: "0600000000", about: "Je mixe." };
        const { subject, text } = buildNotificationEmail(fullRow, TODAY);

        for (const value of [fullRow.email, fullRow.phone, fullRow.about, fullRow.birth_date]) {
            expect(subject + text).not.toContain(value);
        }
    });

    it("keeps the subject on one line, whatever the name contains", () => {
        const { subject } = buildNotificationEmail({ ...REQUEST, first_name: "Camille\r\nBcc: x" }, TODAY);
        expect(subject).toBe("Nouvelle demande d'adhésion : Camille Bcc: x Exemple");
    });
});

describe("notifyWithRetry", () => {
    /** Replaces the real pauses, and remembers their length. */
    const wait = vi.fn(async () => {});
    afterEach(() => wait.mockClear());

    /** A fake sender that gives these results one after the other, and remembers its messages. */
    function senderReturning(...results: (boolean | Error)[]) {
        const messages: EmailMessage[] = [];
        const send: SendEmail = async (message) => {
            const result = results[messages.length];
            messages.push(message);
            if (result instanceof Error) {
                throw result;
            }
            return { ok: result };
        };
        return { send, messages };
    }

    it("sends once when it works", async () => {
        const { send, messages } = senderReturning(true);
        expect(await notifyWithRetry(send, REQUEST, wait)).toBe(true);
        expect(messages).toHaveLength(1);
    });

    it("tries again after a failure, with the same key so that only one email can arrive", async () => {
        const { send, messages } = senderReturning(false, true);
        expect(await notifyWithRetry(send, REQUEST, wait)).toBe(true);
        expect(messages.map((message) => message.idempotencyKey)).toEqual([
            `membership-request/${REQUEST.id}`,
            `membership-request/${REQUEST.id}`,
        ]);
    });

    it("gives up after 3 attempts", async () => {
        const { send, messages } = senderReturning(false, false, false, true);
        expect(await notifyWithRetry(send, REQUEST, wait)).toBe(false);
        expect(messages).toHaveLength(3);
    });

    it("waits longer and longer between two attempts, and not after the last one", async () => {
        const { send } = senderReturning(false, false, false);
        await notifyWithRetry(send, REQUEST, wait);
        expect(wait.mock.calls).toEqual([[1000], [4000]]);
    });

    it("treats an exception as a failure", async () => {
        const { send } = senderReturning(new Error("network"), true);
        expect(await notifyWithRetry(send, REQUEST, wait)).toBe(true);
    });
});

describe("createResendSender", () => {
    function stubResend(status: number, body: unknown) {
        const fetchFn = vi.fn<typeof fetch>(async () => Response.json(body, { status }));
        vi.stubGlobal("fetch", fetchFn);
        return fetchFn;
    }

    it("sends the message to the board, with its idempotency key", async () => {
        const fetchFn = stubResend(200, { id: "email-1" });
        const send = createResendSender("re_test", "Conex <site@example.com>", "bureau@example.com");

        expect(await send(MESSAGE)).toEqual({ ok: true });

        const [url, init] = fetchFn.mock.calls[0];
        expect(String(url)).toBe("https://api.resend.com/emails");
        expect(new Headers(init?.headers).get("idempotency-key")).toBe(MESSAGE.idempotencyKey);
        expect(JSON.parse(String(init?.body))).toMatchObject({
            from: "Conex <site@example.com>",
            to: "bureau@example.com",
            subject: "Sujet",
            text: "Texte",
        });
    });

    it("reports a refusal by Resend, and logs why", async () => {
        stubResend(422, { name: "validation_error", message: "Invalid from", statusCode: 422 });
        const logged = vi.spyOn(console, "error").mockImplementation(() => {});
        const send = createResendSender("re_test", "site@example.com", "bureau@example.com");

        expect(await send(MESSAGE)).toEqual({ ok: false });
        expect(logged.mock.calls.flat().join(" ")).toContain("validation_error");
    });
});

describe("createLogSender", () => {
    it("writes the message in the console instead of sending it", async () => {
        const logged = vi.spyOn(console, "info").mockImplementation(() => {});
        expect(await createLogSender()(MESSAGE)).toEqual({ ok: true });
        expect(logged.mock.calls.flat().join(" ")).toContain("Sujet");
    });
});

describe("createSendEmail", () => {
    it("writes in the console when EMAIL_TRANSPORT is \"log\"", async () => {
        const logged = vi.spyOn(console, "info").mockImplementation(() => {});
        await createSendEmail({ EMAIL_TRANSPORT: "log" })(MESSAGE);
        expect(logged).toHaveBeenCalled();
    });

    it("sends to the board's address, from our sending domain, when it is \"resend\"", async () => {
        const fetchFn = vi.fn<typeof fetch>(async () => Response.json({ id: "email-1" }));
        vi.stubGlobal("fetch", fetchFn);
        await createSendEmail({ EMAIL_TRANSPORT: "resend", RESEND_API_KEY: "re_test" })(MESSAGE);
        expect(JSON.parse(String(fetchFn.mock.calls[0][1]?.body))).toMatchObject({
            from: "Conex <site@notifications.assoconex.fr>",
            to: "conex.event@gmail.com",
        });
    });

    it.each([{}, { EMAIL_TRANSPORT: "pigeon" }, { EMAIL_TRANSPORT: "resend" }])(
        "refuses the incomplete settings %j rather than losing emails silently",
        (settings) => {
            expect(() => createSendEmail(settings)).toThrow(/EMAIL_TRANSPORT/);
        },
    );
});

import { describe, expect, it, vi } from "vitest";
import type { NotificationRequest } from "@/lib/data/membership-requests";
import type { SendEmail } from "@/lib/email/notification";
import { runOutbox } from "./run-outbox";

const NOW = new Date("2026-12-15T12:00:00Z");

function requestCreatedAt(id: string, createdAt: string): NotificationRequest {
    return {
        id,
        first_name: "Camille",
        last_name: "Exemple",
        city: "Lille",
        profile: "motivated",
        requested_status: "conex_member",
        birth_date: "1995-06-01",
        created_at: createdAt,
    };
}

const RECENT = requestCreatedAt("recent", "2026-12-15T11:00:00Z");
const OLD = requestCreatedAt("old", "2026-12-14T11:59:00Z"); // 24 hours and 1 minute earlier

/** Runs the outbox on these requests; `failing` lists the ids whose email never leaves. */
async function run(waiting: NotificationRequest[], failing: string[] = []) {
    const send = vi.fn<SendEmail>(async ({ idempotencyKey }) => ({
        ok: !failing.some((id) => idempotencyKey.endsWith(`/${id}`)),
    }));
    const markNotified = vi.fn(async (id: string) => {
        if (id === "unmarkable") {
            throw new Error("database down");
        }
    });
    const log = { error: vi.fn<(message: string) => void>() };
    const wait = vi.fn(async () => {});
    const result = await runOutbox({ listUnnotified: async () => waiting, markNotified, send, wait, now: NOW, log });
    return {
        result,
        send,
        wait,
        marked: markNotified.mock.calls.map(([id]) => id),
        errors: log.error.mock.calls.map(([message]) => message),
    };
}

describe("runOutbox", () => {
    it("does nothing when no request is waiting", async () => {
        const { result, send, errors } = await run([]);
        expect(result).toEqual({ sent: 0, failed: 0 });
        expect(send).not.toHaveBeenCalled();
        expect(errors).toEqual([]);
    });

    it("sends the waiting emails and marks their requests", async () => {
        const { result, marked, errors } = await run([OLD, RECENT]);
        expect(result).toEqual({ sent: 2, failed: 0 });
        expect(marked).toEqual(["old", "recent"]);
        expect(errors).toEqual([]);
    });

    it("pauses between two requests, so as not to send too fast for Resend", async () => {
        const { wait } = await run([OLD, RECENT]);
        expect(wait.mock.calls).toEqual([[500]]);
    });

    it("never marks a request whose email did not leave, and goes on with the others", async () => {
        const { result, marked } = await run([OLD, RECENT], ["old"]);
        expect(result).toEqual({ sent: 1, failed: 1 });
        expect(marked).toEqual(["recent"]);
    });

    it("reports a request still waiting after 24 hours, by its id only", async () => {
        const { errors } = await run([OLD, RECENT], ["old", "recent"]);
        expect(errors).toHaveLength(1);
        expect(errors[0]).toContain("old");
        expect(errors[0]).not.toContain("Camille");
    });

    it("goes on when a request cannot be marked, and reports it", async () => {
        const unmarkable = requestCreatedAt("unmarkable", RECENT.created_at);
        const { result, marked, errors } = await run([unmarkable, RECENT]);
        expect(result).toEqual({ sent: 1, failed: 1 });
        expect(marked).toEqual(["unmarkable", "recent"]);
        expect(errors[0]).toContain("unmarkable");
    });
});

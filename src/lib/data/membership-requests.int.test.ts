import { describe, expect, it } from "vitest";
import type { MembershipRequestInput } from "@/lib/membership/schema";
import {
    createMembershipRequest,
    getRequestForNotification,
    listUnnotifiedRequests,
    markNotified,
} from "./membership-requests";
import { createSupabaseAdmin } from "./supabase";

// These requests stay in the local database afterwards: `npx supabase db reset` removes them.

const { SUPABASE_URL = "", SUPABASE_SECRET_KEY = "", SUPABASE_PUBLISHABLE_KEY = "" } = process.env;

const server = createSupabaseAdmin(SUPABASE_URL, SUPABASE_SECRET_KEY);
/** What anyone could build at home, with the public key. */
const visitor = createSupabaseAdmin(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);

const UNKNOWN_ID = "00000000-0000-4000-8000-000000000000";
const ALL = 1000;

const VALID_REQUEST: MembershipRequestInput = {
    first_name: "Test",
    last_name: "Intégration",
    birth_date: "1995-06-01",
    city: "Lille",
    email: "test-integration@example.com",
    profile: "motivated",
    requested_status: "conex_member",
    about: "Fausse demande des tests.",
    image_consent_requested: false,
};

/** Passes Zod's types but not the database: a parent's email for an adult. */
const REFUSED_REQUEST: MembershipRequestInput = { ...VALID_REQUEST, parent_email: "parent@example.com" };

async function readNotifiedAt(id: string): Promise<string | null | undefined> {
    const { data } = await server.from("membership_requests").select("notified_at").eq("id", id).single();
    return data?.notified_at;
}

async function isWaitingForNotification(id: string): Promise<boolean> {
    const waiting = await listUnnotifiedRequests(server, ALL);
    return waiting.some((request) => request.id === id);
}

describe("createMembershipRequest", () => {
    it("records a request, which can then be read back", async () => {
        const { id } = await createMembershipRequest(server, VALID_REQUEST);

        // toEqual: nothing more than this, so no email, phone or free text can end up in the board's email.
        expect(await getRequestForNotification(server, id)).toEqual({
            id,
            first_name: "Test",
            last_name: "Intégration",
            city: "Lille",
            profile: "motivated",
            requested_status: "conex_member",
            birth_date: "1995-06-01",
            created_at: expect.any(String),
        });
    });

    it("records once a request sent twice with the same id", async () => {
        const id = crypto.randomUUID();
        expect(await createMembershipRequest(server, VALID_REQUEST, id)).toEqual({ id });
        expect(await createMembershipRequest(server, { ...VALID_REQUEST, image_consent_requested: true }, id))
            .toEqual({ id });

        const { data: consents } = await server.from("image_consents").select("id").eq("request_id", id);
        expect(consents).toEqual([]); // the second one changed nothing
    });

    it("throws when the database refuses the request", async () => {
        await expect(createMembershipRequest(server, REFUSED_REQUEST)).rejects.toThrow("23514");
    });

    it("never puts personal data in the error: it ends up in the logs", async () => {
        // Refused by a table constraint: Postgres then sends back the whole row in the error details.
        const request: MembershipRequestInput = { ...VALID_REQUEST, artist_name: "DJ Exemple" };
        const error: unknown = await createMembershipRequest(server, request).catch((caught) => caught);

        expect(error).toBeInstanceOf(Error);
        const { message, stack, cause } = error as Error;
        expect(JSON.stringify([message, stack, cause])).not.toContain(VALID_REQUEST.email);
    });

    it("is refused with the public key", async () => {
        await expect(createMembershipRequest(visitor, VALID_REQUEST)).rejects.toThrow("42501");
    });
});

describe("getRequestForNotification", () => {
    it("throws when the request does not exist", async () => {
        await expect(getRequestForNotification(server, UNKNOWN_ID)).rejects.toThrow();
    });

    it("is refused with the public key", async () => {
        const { id } = await createMembershipRequest(server, VALID_REQUEST);
        await expect(getRequestForNotification(visitor, id)).rejects.toThrow("42501");
    });
});

describe("listUnnotifiedRequests", () => {
    it("returns the oldest requests first, no more than the limit", async () => {
        await createMembershipRequest(server, VALID_REQUEST);
        await createMembershipRequest(server, VALID_REQUEST);

        const dates = (await listUnnotifiedRequests(server, ALL)).map((request) => request.created_at);
        expect(dates).toEqual([...dates].sort());
        expect(await listUnnotifiedRequests(server, 1)).toHaveLength(1);
    });

    it("throws instead of returning an empty list when the read fails", async () => {
        await expect(listUnnotifiedRequests(visitor, ALL)).rejects.toThrow("42501");
    });
});

describe("markNotified", () => {
    it("takes the request out of the waiting list, once and for all", async () => {
        const { id } = await createMembershipRequest(server, VALID_REQUEST);
        expect(await isWaitingForNotification(id)).toBe(true);

        await markNotified(server, id);
        expect(await isWaitingForNotification(id)).toBe(false);

        const firstDate = await readNotifiedAt(id);
        expect(firstDate).toEqual(expect.any(String));
        await markNotified(server, id);
        expect(await readNotifiedAt(id)).toBe(firstDate);
    });

    it("is refused with the public key", async () => {
        const { id } = await createMembershipRequest(server, VALID_REQUEST);
        await expect(markNotified(visitor, id)).rejects.toThrow("42501");
    });
});

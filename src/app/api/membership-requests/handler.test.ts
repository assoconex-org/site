import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { handleMembershipRequest, type RouteDeps } from "./handler";

const IP = "203.0.113.7";

const VALID_BODY = {
    turnstile_token: "token",
    first_name: "Camille",
    last_name: "Exemple",
    birth_date: "1995-06-01",
    city: "Lille",
    email: "camille@example.com",
    profile: "motivated",
    requested_status: "conex_member",
    about: "Je filme des concerts.",
    image_consent_requested: false,
};

/** Dependencies where everything works; each test replaces the one it is about. */
function fakeDeps(changes: Partial<RouteDeps> = {}): RouteDeps {
    return {
        rateLimit: vi.fn<RouteDeps["rateLimit"]>(async () => true),
        verifyTurnstile: vi.fn<RouteDeps["verifyTurnstile"]>(async () => true),
        createRequest: vi.fn<RouteDeps["createRequest"]>(async () => ({ id: "new-id" })),
        notify: vi.fn<RouteDeps["notify"]>(async () => {}),
        ...changes,
    };
}

function post(body: BodyInit, headers: Record<string, string> = {}): Request {
    return new Request("https://example.com/api/membership-requests", {
        method: "POST",
        body,
        headers: { "cf-connecting-ip": IP, ...headers },
    });
}

function postJson(body: unknown): Request {
    return post(JSON.stringify(body));
}

function expectNothingRecorded(deps: RouteDeps) {
    expect(deps.createRequest).not.toHaveBeenCalled();
    expect(deps.notify).not.toHaveBeenCalled();
}

let logged: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
    vi.restoreAllMocks();
});

describe("handleMembershipRequest", () => {
    it("records a valid request, tells the board and answers 201", async () => {
        const deps = fakeDeps();
        const response = await handleMembershipRequest(postJson(VALID_BODY), deps);

        expect(response.status).toBe(201);
        expect(await response.json()).toEqual({ id: "new-id" });
        expect(deps.rateLimit).toHaveBeenCalledWith(IP);
        expect(deps.verifyTurnstile).toHaveBeenCalledWith("token", IP);
        expect(deps.createRequest).toHaveBeenCalledOnce();
        expect(deps.notify).toHaveBeenCalledExactlyOnceWith("new-id");
    });

    it("records under the id given by the form, so that sending twice records once", async () => {
        const request_id = "11111111-1111-4111-8111-111111111111";
        const deps = fakeDeps();
        await handleMembershipRequest(postJson({ ...VALID_BODY, request_id }), deps);
        expect(deps.createRequest).toHaveBeenCalledWith(expect.anything(), request_id);
    });

    it.each([["missing", undefined], ["not an id", "1; drop table"], ["not a text", 42]])(
        "lets the database choose the id when it is %s", async (_case, request_id) => {
            const deps = fakeDeps();
            const response = await handleMembershipRequest(postJson({ ...VALID_BODY, request_id }), deps);
            expect(response.status).toBe(201);
            expect(deps.createRequest).toHaveBeenCalledWith(expect.anything(), undefined);
        },
    );

    it("stops at the rate limit, before any other check", async () => {
        const deps = fakeDeps({ rateLimit: async () => false });
        const response = await handleMembershipRequest(postJson(VALID_BODY), deps);

        expect(response.status).toBe(429);
        expect(await response.json()).toEqual({ error: "rate_limited" });
        expect(deps.verifyTurnstile).not.toHaveBeenCalled();
        expectNothingRecorded(deps);
    });

    it.each([
        ["announced", { "content-length": "40000" }],
        ["not announced", {}],
    ])("refuses a body over 32 KB (size %s)", async (_case, headers) => {
        const deps = fakeDeps();
        const body = JSON.stringify({ ...VALID_BODY, about: "a".repeat(33 * 1024) });
        const response = await handleMembershipRequest(post(body, headers), deps);

        expect(response.status).toBe(413);
        expect(await response.json()).toEqual({ error: "too_large" });
        expectNothingRecorded(deps);
    });

    it("counts the size in bytes: an accented letter weighs two", async () => {
        const body = JSON.stringify({ ...VALID_BODY, about: "é".repeat(17 * 1024) });
        expect((await handleMembershipRequest(post(body), fakeDeps())).status).toBe(413);
    });

    it.each(["", "not json", "{"])("refuses the body %j, which is not JSON", async (body) => {
        const deps = fakeDeps();
        const response = await handleMembershipRequest(post(body), deps);

        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({ error: "invalid_json" });
        expectNothingRecorded(deps);
    });

    it("refuses when Turnstile says no", async () => {
        const deps = fakeDeps({ verifyTurnstile: async () => false });
        const response = await handleMembershipRequest(postJson(VALID_BODY), deps);

        expect(response.status).toBe(403);
        expect(await response.json()).toEqual({ error: "turnstile" });
        expectNothingRecorded(deps);
    });

    it.each([null, [], "text", { ...VALID_BODY, turnstile_token: 42 }])(
        "gives Turnstile no token when the body is %j",
        async (body) => {
            const deps = fakeDeps({ verifyTurnstile: vi.fn(async (token) => token !== undefined) });
            const response = await handleMembershipRequest(postJson(body), deps);

            expect(response.status).toBe(403);
            expect(deps.verifyTurnstile).toHaveBeenCalledWith(undefined, IP);
        },
    );

    it("refuses invalid data, naming the fields", async () => {
        const deps = fakeDeps();
        const response = await handleMembershipRequest(postJson({ ...VALID_BODY, email: "pas-un-mail" }), deps);

        expect(response.status).toBe(400);
        expect(await response.json()).toEqual({
            error: "validation",
            fieldErrors: { email: ["Cet e-mail n'a pas l'air valide."] },
        });
        expectNothingRecorded(deps);
    });

    it("never passes on what only the board can fill in", async () => {
        const createRequest = vi.fn<RouteDeps["createRequest"]>(async () => ({ id: "new-id" }));
        const body = { ...VALID_BODY, state: "accepted", notified_at: "2026-12-15" };
        await handleMembershipRequest(postJson(body), fakeDeps({ createRequest }));

        const [recorded] = createRequest.mock.calls[0];
        expect(recorded).not.toHaveProperty("state");
        expect(recorded).not.toHaveProperty("notified_at");
        expect(recorded).not.toHaveProperty("turnstile_token");
    });

    it("still answers 201 when the board cannot be told: the outbox will do it", async () => {
        const deps = fakeDeps({ notify: async () => Promise.reject(new Error("Resend is down")) });
        expect((await handleMembershipRequest(postJson(VALID_BODY), deps)).status).toBe(201);
        expect(logged).toHaveBeenCalled();
    });

    it("answers 500 without any internal detail when the request cannot be recorded", async () => {
        const deps = fakeDeps({ createRequest: async () => Promise.reject(new Error("23514 secret detail")) });
        const response = await handleMembershipRequest(postJson(VALID_BODY), deps);

        expect(response.status).toBe(500);
        expect(await response.json()).toEqual({ error: "server" });
        expect(deps.notify).not.toHaveBeenCalled();
        expect(logged).toHaveBeenCalled();
    });

    it("answers 500 when the rate limiter itself fails", async () => {
        const deps = fakeDeps({ rateLimit: async () => Promise.reject(new Error("binding missing")) });
        expect((await handleMembershipRequest(postJson(VALID_BODY), deps)).status).toBe(500);
        expectNothingRecorded(deps);
    });
});

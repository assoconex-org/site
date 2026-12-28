import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { verifyTurnstile } from "./turnstile";

const SECRET = "secret";
const IP = "203.0.113.7";

function fetchReturning(body: unknown, status = 200) {
    return vi.fn<typeof fetch>(async () => Response.json(body, { status }));
}

let logged: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
    logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
    vi.restoreAllMocks();
});

describe("verifyTurnstile", () => {
    it("asks Cloudflare about the token, and accepts what it accepts", async () => {
        const fetchFn = fetchReturning({ success: true });
        expect(await verifyTurnstile("token", SECRET, IP, fetchFn)).toBe(true);

        const [url, init] = fetchFn.mock.calls[0];
        expect(url).toBe("https://challenges.cloudflare.com/turnstile/v0/siteverify");
        expect(init?.method).toBe("POST");
        expect(JSON.parse(String(init?.body))).toEqual({ secret: SECRET, response: "token", remoteip: IP });
    });

    it("leaves the address out when it is unknown", async () => {
        const fetchFn = fetchReturning({ success: true });
        await verifyTurnstile("token", SECRET, null, fetchFn);
        expect(JSON.parse(String(fetchFn.mock.calls[0][1]?.body))).toEqual({ secret: SECRET, response: "token" });
    });

    it("refuses what Cloudflare refuses", async () => {
        const fetchFn = fetchReturning({ success: false, "error-codes": ["timeout-or-duplicate"] });
        expect(await verifyTurnstile("token", SECRET, IP, fetchFn)).toBe(false);
    });

    it("says nothing in the logs about a token that is only expired or false", async () => {
        for (const code of ["timeout-or-duplicate", "invalid-input-response"]) {
            await verifyTurnstile("token", SECRET, IP, fetchReturning({ success: false, "error-codes": [code] }));
        }
        expect(logged).not.toHaveBeenCalled();
    });

    it.each([
        ["our secret is wrong", fetchReturning({ success: false, "error-codes": ["invalid-input-secret"] })],
        ["Cloudflare is down", fetchReturning({}, 503)],
        ["the network fails", vi.fn<typeof fetch>(async () => Promise.reject(new Error("network")))],
    ])("reports it when %s, without the token nor the secret", async (_case, fetchFn) => {
        await verifyTurnstile("visitor-token", "our-secret", IP, fetchFn);
        expect(logged).toHaveBeenCalledOnce();
        expect(JSON.stringify(logged.mock.calls)).not.toMatch(/visitor-token|our-secret/);
    });

    it.each([
        ["missing", undefined],
        ["empty", ""],
        ["longer than 2,048 characters", "a".repeat(2049)],
    ])("refuses a token that is %s without calling Cloudflare", async (_case, token) => {
        const fetchFn = fetchReturning({ success: true });
        expect(await verifyTurnstile(token, SECRET, IP, fetchFn)).toBe(false);
        expect(fetchFn).not.toHaveBeenCalled();
    });

    it.each([
        ["does not answer", vi.fn<typeof fetch>(async () => Promise.reject(new Error("network")))],
        ["answers with an error", fetchReturning({ success: true }, 500)],
        ["answers something unreadable", vi.fn<typeof fetch>(async () => new Response("<html>"))],
    ])("refuses when Cloudflare %s", async (_case, fetchFn) => {
        expect(await verifyTurnstile("token", SECRET, IP, fetchFn)).toBe(false);
    });

    it("stops waiting after 10 seconds", async () => {
        const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(AbortSignal.abort());
        // Like the real fetch: refuses at once when its signal is already aborted.
        const fetchFn = vi.fn<typeof fetch>(async (_url, init) => {
            init?.signal?.throwIfAborted();
            return Response.json({ success: true });
        });
        expect(await verifyTurnstile("token", SECRET, IP, fetchFn)).toBe(false);
        expect(timeout).toHaveBeenCalledWith(10_000);
        timeout.mockRestore();
    });
});

import { parseMembershipRequest, type MembershipRequestInput } from "@/lib/membership/schema";

/**
 * What the route needs from outside. Passed in rather than imported,
 * so that the tests run without network, database or email.
 */
export type RouteDeps = {
    /** False when this address sends too many requests. */
    rateLimit: (ip: string | null) => Promise<boolean>;
    verifyTurnstile: (token: string | undefined, ip: string | null) => Promise<boolean>;
    /** `id` is chosen by the form: recording twice with the same one has no effect. */
    createRequest: (input: MembershipRequestInput, id: string | undefined) => Promise<{ id: string }>;
    /** Tells the board about the request that was just recorded. */
    notify: (id: string) => Promise<void>;
};

const MAX_BODY_BYTES = 32 * 1024;
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/**
 * Receives a membership request. The checks go from the cheapest to the most expensive,
 * and nothing is recorded unless all of them pass.
 */
export async function handleMembershipRequest(request: Request, deps: RouteDeps): Promise<Response> {
    try {
        const ip = request.headers.get("cf-connecting-ip"); // set by Cloudflare, a visitor cannot fake it
        if (!(await deps.rateLimit(ip))) {
            return Response.json({ error: "rate_limited" }, { status: 429 });
        }

        const text = await readLimitedText(request);
        if (text === null) {
            return Response.json({ error: "too_large" }, { status: 413 });
        }

        let body: unknown;
        try {
            body = JSON.parse(text);
        } catch {
            return Response.json({ error: "invalid_json" }, { status: 400 });
        }

        if (!(await deps.verifyTurnstile(readText(body, "turnstile_token"), ip))) {
            return Response.json({ error: "turnstile" }, { status: 403 });
        }

        const result = parseMembershipRequest(body);
        if (!result.success) {
            return Response.json({ error: "validation", fieldErrors: result.fieldErrors }, { status: 400 });
        }

        const requestId = readText(body, "request_id");
        const { id } = await deps.createRequest(result.data, UUID.test(requestId ?? "") ? requestId : undefined);
        await notifySafely(id, deps);
        return Response.json({ id }, { status: 201 });
    } catch (error) {
        // The visitor only learns that it failed; the reason stays in our logs.
        console.error("Membership request not recorded:", error);
        return Response.json({ error: "server" }, { status: 500 });
    }
}

/** The request is already recorded: a failure here must not look like a failure to the visitor. */
async function notifySafely(id: string, deps: RouteDeps): Promise<void> {
    try {
        await deps.notify(id);
    } catch (error) {
        console.error(`Request ${id}: the board was not told, the outbox will try again:`, error);
    }
}

/** Reads the body, or returns null as soon as it goes over the limit (without reading the rest). */
async function readLimitedText(request: Request): Promise<string | null> {
    if (Number(request.headers.get("content-length")) > MAX_BODY_BYTES) {
        return null;
    }
    const reader = request.body?.getReader();
    if (!reader) {
        return "";
    }
    const decoder = new TextDecoder();
    let text = "";
    let size = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) {
            return text + decoder.decode();
        }
        size += value.byteLength;
        if (size > MAX_BODY_BYTES) {
            await reader.cancel();
            return null;
        }
        text += decoder.decode(value, { stream: true });
    }
}

/** The fields that come with the form without being part of the request. */
function readText(body: unknown, name: "turnstile_token" | "request_id"): string | undefined {
    if (typeof body !== "object" || body === null) {
        return undefined;
    }
    const value = (body as Record<string, unknown>)[name];
    return typeof value === "string" ? value : undefined;
}

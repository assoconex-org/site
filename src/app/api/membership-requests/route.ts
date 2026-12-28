import { getCloudflareContext } from "@opennextjs/cloudflare";
import {
    createMembershipRequest,
    getRequestForNotification,
    markNotified,
} from "@/lib/data/membership-requests";
import { createSupabaseAdmin } from "@/lib/data/supabase";
import { createSendEmail, notifyWithRetry } from "@/lib/email/notification";
import { verifyTurnstile } from "@/lib/security/turnstile";
import { handleMembershipRequest } from "./handler";

/** POST /api/membership-requests: plugs the real services into the handler, which holds the logic. */
export async function POST(request: Request): Promise<Response> {
    const { env, ctx } = getCloudflareContext();
    const db = createSupabaseAdmin(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY);

    async function tellBoard(id: string): Promise<void> {
        const membershipRequest = await getRequestForNotification(db, id);
        if (await notifyWithRetry(createSendEmail(env), membershipRequest)) {
            await markNotified(db, id);
        }
    }

    return handleMembershipRequest(request, {
        // No address: only on a developer's computer, Cloudflare always gives one.
        rateLimit: async (ip) => ip === null || (await env.MEMBERSHIP_RATE_LIMITER.limit({ key: ip })).success,
        verifyTurnstile: (token, ip) => verifyTurnstile(token, env.TURNSTILE_SECRET_KEY, ip),
        createRequest: (input, id) => createMembershipRequest(db, input, id),
        // Goes on after the answer: a slow email service must not keep the visitor waiting.
        notify: async (id) =>
            ctx.waitUntil(tellBoard(id).catch((error) => console.error(`Request ${id}: board not told:`, error))),
    });
}

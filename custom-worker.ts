import { listUnnotifiedRequests, markNotified } from "@/lib/data/membership-requests";
import { createSupabaseAdmin } from "@/lib/data/supabase";
import { createSendEmail } from "@/lib/email/notification";
import { runOutbox } from "@/lib/outbox/run-outbox";
import { wait } from "@/lib/wait";
// eslint-disable-next-line @typescript-eslint/ban-ts-comment -- "expect-error" would fail once the file exists
// @ts-ignore: written by the OpenNext build, absent before it
import openNextWorker from "./.open-next/worker.js";

/** Emails sent again per run. More would wait for the next hour. */
const MAX_PER_RUN = 20;

/**
 * The entry point of the site on Cloudflare: the pages and the API, served by OpenNext,
 * plus the hourly job (see "triggers" in wrangler.jsonc).
 */
const worker = {
    fetch: openNextWorker.fetch,

    /** Sends the emails that did not leave. Reading the database every hour also keeps Supabase awake. */
    async scheduled(_controller: unknown, env: CloudflareEnv): Promise<void> {
        const db = createSupabaseAdmin(env.SUPABASE_URL, env.SUPABASE_SECRET_KEY);
        const { sent, failed } = await runOutbox({
            listUnnotified: () => listUnnotifiedRequests(db, MAX_PER_RUN),
            markNotified: (id) => markNotified(db, id),
            send: createSendEmail(env),
            wait,
            now: new Date(),
            log: console,
        });
        if (sent + failed > 0) {
            console.log(`Outbox: ${sent} sent, ${failed} failed`);
        }
    },
};

export default worker;

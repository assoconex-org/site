import type { NotificationRequest } from "@/lib/data/membership-requests";
import { notifyWithRetry, type SendEmail } from "@/lib/email/notification";

export type OutboxDeps = {
    listUnnotified: () => Promise<NotificationRequest[]>;
    markNotified: (id: string) => Promise<void>;
    send: SendEmail;
    now: Date;
    log: { error: (message: string) => void };
};

const LATE_AFTER_MS = 24 * 60 * 60 * 1000;

/**
 * The outbox: sends again the emails that did not leave when the request was recorded.
 * Runs every hour (custom-worker.ts). One request failing does not stop the others.
 * The logs name a request by its id only, never by the person's name.
 */
export async function runOutbox(deps: OutboxDeps): Promise<{ sent: number; failed: number }> {
    const { listUnnotified, markNotified, send, now, log } = deps;
    const result = { sent: 0, failed: 0 };

    for (const request of await listUnnotified()) {
        if (!(await notifyWithRetry(send, request))) {
            result.failed++;
            if (now.getTime() - Date.parse(request.created_at) > LATE_AFTER_MS) {
                log.error(`Request ${request.id}: the board has not been told after more than 24 hours`);
            }
            continue;
        }
        try {
            await markNotified(request.id);
            result.sent++;
        } catch (error) {
            // Tried again next hour: the idempotency key prevents a second email.
            result.failed++;
            log.error(`Request ${request.id}: email sent but not marked (${String(error)})`);
        }
    }
    return result;
}

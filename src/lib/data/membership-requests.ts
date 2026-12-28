import type { MembershipRequestInput } from "@/lib/membership/schema";
import type { Database } from "./database.types";
import type { Db } from "./supabase";

type MembershipRequestRow = Database["public"]["Tables"]["membership_requests"]["Row"];

/** What the email to the board needs, and nothing more: no contact details, no free text. */
export type NotificationRequest = Pick<
    MembershipRequestRow,
    "id" | "first_name" | "last_name" | "city" | "profile" | "requested_status" | "birth_date" | "created_at"
>;

const NOTIFICATION_COLUMNS = "id, first_name, last_name, city, profile, requested_status, birth_date, created_at";

/**
 * Records a request and, if the box was ticked, its image consent. Throws if the database refuses it.
 *
 * @param id if a request already has this id, nothing is recorded: the visitor has sent the same form twice
 */
export async function createMembershipRequest(
    db: Db,
    input: MembershipRequestInput,
    id?: string,
): Promise<{ id: string }> {
    const { data, error } = await db.rpc("submit_membership_request", { request: { ...input, id } });
    if (error) {
        throw databaseError("create a membership request", error);
    }
    return { id: data };
}

/** Throws if the request does not exist. */
export async function getRequestForNotification(db: Db, id: string): Promise<NotificationRequest> {
    const { data, error } = await db
        .from("membership_requests")
        .select(NOTIFICATION_COLUMNS)
        .eq("id", id)
        .single();
    if (error) {
        throw databaseError("read a membership request", error);
    }
    return data;
}

/** The requests the board has not been told about yet, oldest first. */
export async function listUnnotifiedRequests(db: Db, limit: number): Promise<NotificationRequest[]> {
    const { data, error } = await db
        .from("membership_requests")
        .select(NOTIFICATION_COLUMNS)
        .is("notified_at", null)
        .order("created_at")
        .limit(limit);
    if (error) {
        throw databaseError("list the unnotified requests", error);
    }
    return data;
}

/** Notes that the board was told about a request. Keeps the first date if called again. */
export async function markNotified(db: Db, id: string): Promise<void> {
    const { error } = await db
        .from("membership_requests")
        .update({ notified_at: new Date().toISOString() })
        .eq("id", id)
        .is("notified_at", null);
    if (error) {
        throw databaseError("mark a request as notified", error);
    }
}

/**
 * Keeps the code and the short message only. Postgres can put the whole refused row
 * in `details`: name, email, birth date… which must not end up in the logs.
 */
function databaseError(action: string, error: { code: string; message: string }): Error {
    return new Error(`Could not ${action}: ${error.code} ${error.message}`);
}

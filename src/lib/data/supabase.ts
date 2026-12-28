import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

export type Db = SupabaseClient<Database>;

/**
 * Connects to Supabase from the server. With the secret key, the RLS rules do not apply:
 * never call this from a client component.
 */
export function createSupabaseAdmin(url: string, secretKey: string): Db {
    return createClient<Database>(url, secretKey, {
        // No signed-in user here: nothing to keep between two requests.
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    });
}

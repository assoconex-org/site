/**
 * What Cloudflare gives the site at run time, read with `getCloudflareContext().env`.
 * Adds to the interface declared by OpenNext. Keep in step with wrangler.jsonc and .dev.vars.example.
 */
interface CloudflareEnv {
    // Secrets
    SUPABASE_URL: string;
    SUPABASE_SECRET_KEY: string;
    TURNSTILE_SECRET_KEY: string;
    RESEND_API_KEY?: string;

    // Settings
    EMAIL_TRANSPORT: string;

    // Bindings
    MEMBERSHIP_RATE_LIMITER: { limit(options: { key: string }): Promise<{ success: boolean }> };
}

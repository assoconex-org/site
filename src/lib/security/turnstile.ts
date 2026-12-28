const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_TOKEN_LENGTH = 2048; // the longest token Turnstile gives
const TIMEOUT_MS = 10_000;

/**
 * Asks Cloudflare whether the token given by the anti-robot widget is real.
 * In doubt (no answer, error…), the answer is no.
 *
 * @param fetchFn replaced in tests, to work without the network
 */
export async function verifyTurnstile(
    token: string | undefined,
    secret: string,
    remoteIp: string | null,
    fetchFn: typeof fetch = fetch,
): Promise<boolean> {
    if (!token || token.length > MAX_TOKEN_LENGTH) {
        return false;
    }
    try {
        const response = await fetchFn(SITEVERIFY_URL, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ secret, response: token, remoteip: remoteIp ?? undefined }),
            signal: AbortSignal.timeout(TIMEOUT_MS),
        });
        if (!response.ok) {
            return false;
        }
        const result: { success?: boolean } = await response.json();
        return result.success === true;
    } catch {
        return false;
    }
}

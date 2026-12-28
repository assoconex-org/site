const SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_TOKEN_LENGTH = 2048; // the longest token Turnstile gives
const TIMEOUT_MS = 10_000;

/** What a visitor's token can be guilty of. Anything else is a problem on our side or Cloudflare's. */
const TOKEN_ERRORS = ["invalid-input-response", "timeout-or-duplicate"];

/**
 * Asks Cloudflare whether the token given by the anti-robot widget is real.
 * In doubt (no answer, error…), the answer is no, and the logs say why:
 * otherwise a wrong secret would silently refuse everyone.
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
            console.error(`Turnstile answered ${response.status}`);
            return false;
        }
        const result: { success?: boolean; "error-codes"?: string[] } = await response.json();
        const errors = (result["error-codes"] ?? []).filter((code) => !TOKEN_ERRORS.includes(code));
        if (errors.length > 0) {
            console.error(`Turnstile could not check a token: ${errors.join(", ")}`);
        }
        return result.success === true;
    } catch (error) {
        console.error("Turnstile could not be reached:", String(error));
        return false;
    }
}
